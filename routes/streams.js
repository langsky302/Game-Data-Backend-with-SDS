const express = require("express");
const router = express.Router();
const { SDK, SchemaEncoder, zeroBytes32 } = require("@somnia-chain/streams");
const { createPublicClient, createWalletClient, http, toHex } = require("viem");
const { privateKeyToAccount } = require("viem/accounts");
const { waitForTransactionReceipt } = require("viem/actions");
const { dreamChain } = require("../dream-chain");
require("dotenv").config();

// Create SDK clients
const publicClient = createPublicClient({
  chain: dreamChain,
  transport: http(),
});

const walletClient = createWalletClient({
  account: privateKeyToAccount(process.env.PRIVATE_KEY),
  chain: dreamChain,
  transport: http(),
});

const sdk = new SDK({ public: publicClient, wallet: walletClient });

// Define schema
const playerSchema = `address wallet, uint256 level, uint256 gold, string characterData`;
const encoder = new SchemaEncoder(playerSchema);

let schemaId;

// ✅ Compute + register schema once on startup
(async () => {
  schemaId = await sdk.streams.computeSchemaId(playerSchema);
  console.log("📘 Schema ID:", schemaId);

  try {
    const txHash = await sdk.streams.registerDataSchemas(
      [
        {
          id: "player_info_v2",
          schema: playerSchema,
          parentSchemaId: zeroBytes32,
        },
      ],
      true
    );

    if (txHash) {
      await waitForTransactionReceipt(publicClient, { hash: txHash });
      console.log(`✅ Schema registered: ${txHash}`);
    } else {
      console.log("ℹ️ Schema already registered — no action required.");
    }
  } catch (err) {
    console.warn("⚠️ Schema may already exist:", err.message);
  }
})();

/**
 * 📍 GET /api/schema
 * Trả về schemaId hiện tại
 */
router.get("/schema", (req, res) => {
  res.json({ schemaId });
});

/**
 * 📍 POST /api/publish
 * Gửi dữ liệu mới lên Somnia Streams
 * Body: { wallet, level, gold, character }
 */
router.post("/publish", async (req, res) => {
  try {
    const { wallet, level, gold, character } = req.body;

    if (!wallet || level == null || gold == null || !character) {
      return res
        .status(400)
        .json({ error: "Missing wallet, level, gold, or character" });
    }

    const characterJSON = JSON.stringify(character);

    const data = encoder.encodeData([
      { name: "wallet", value: wallet, type: "address" },
      { name: "level", value: BigInt(level), type: "uint256" },
      { name: "gold", value: BigInt(gold), type: "uint256" },
      { name: "characterData", value: characterJSON, type: "string" }, // 🔴
    ]);

    const dataStreams = [
      { id: toHex(`player-${Date.now()}`, { size: 32 }), schemaId, data },
    ];

    const tx = await sdk.streams.set(dataStreams);

    console.log(
      `✅ Published: ${wallet} | Level ${level} | Gold ${gold} | Character ${character} | Tx ${tx}`
    );

    res.json({ success: true, txHash: tx });
  } catch (err) {
    console.error("❌ Publish error:", err);
    res.status(500).json({ error: err.message });
  }
});

/**
 * 📍 GET /api/data
 * 🔴 Truy xuất toàn bộ dữ liệu người chơi
 */
router.get("/data", async (req, res) => {
  try {
    const publisher = process.env.PUBLISHER_WALLET;
    const allData = await sdk.streams.getAllPublisherDataForSchema(
      schemaId,
      publisher
    );

    const formatted = allData.map((item) => {
      let wallet = "",
        level = 0,
        gold = 0,
        character = "";

      for (const field of item) {
        const val = field.value?.value ?? field.value;
        if (field.name === "wallet") wallet = val;
        if (field.name === "level") level = Number(val);
        if (field.name === "gold") gold = Number(val);
        if (field.name === "characterData") {
          try {
            characterData = JSON.parse(val); // 🔴 parse lại JSON string
          } catch {
            characterData = { raw: val };
          }
        }
      }
      return { wallet, level, gold, characterData }; // 🔴
    });

    res.json({
      totalPlayers: formatted.length,
      players: formatted,
    });
  } catch (err) {
    console.error("❌ Fetch error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
