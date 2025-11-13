# 🎮 Game Data Backend with Somnia Data Stream (SDS)

A sample backend demonstrating how to use the **Somnia Data Stream SDK (SDS)** to store, fetch, and manage player data for Web3 games.  
This backend is built using **Node.js + Express + Viem**, and connects directly to the **Somnia Dream Chain (Testnet)** to write on-chain gameplay data such as wallet, level, gold, and character information.

---

## 🌙 Overview

**Somnia Data Stream (SDS)** provides a secure, real-time, on-chain data streaming infrastructure for games in the Somnia ecosystem.  
With this backend, developers can:

- 🧩 Register a custom data schema (wallet, level, gold, character, …)
- 📤 Publish real-time gameplay data on-chain via SDS
- 📥 Retrieve on-chain player records for use in leaderboards or progression tracking
- ⚙️ Integrate Unity, game engines, frontend apps, or AI agents for gameplay analytics

---

## 📁 Project Structure

```
Game-Data-Backend-with-SDS/
│
├── routes/
│   └── streams.js          # Main SDS logic: schema, publish, fetch data
│
├── dream-chain.js          # Somnia Dream Testnet configuration
├── Server.js               # Express server with CORS enabled
├── .env                    # Private key + publisher wallet
├── package.json
└── package-lock.json
```

---

## ⚙️ Installation & Setup

### 1️⃣ Clone the repository

```bash
git clone https://github.com/langsky302/Game-Data-Backend-with-SDS.git
cd Game-Data-Backend-with-SDS
```

### 2️⃣ Install dependencies

```bash
npm install
```

### 3️⃣ Create `.env` file

Create a `.env` file in the root folder:

```env
PRIVATE_KEY=0xYOUR_PRIVATE_KEY
PUBLISHER_WALLET=0xYOUR_WALLET_ADDRESS
PORT=3000
```

> ⚠️ **Note:** Use a wallet on **Somnia Dream Chain**.  
> You can request testnet STT from the faucet:  
> **https://dream.somnia.network/**

### 4️⃣ Run the server

```bash
node Server.js
```

**Expected output:**

```
📘 Schema ID: 0xabc123...
✅ Schema registered: 0xdef456...
🚀 Express backend running on port 3000
```

---

## 🔗 API Endpoints

### 📘 GET `/api/schema`

Returns the registered `schemaId`.

**Response:**

```json
{
  "schemaId": "0x7a1f..."
}
```

---

### 📤 POST `/api/publish`

Publishes new gameplay data to Somnia Data Stream.

**Request body:**

```json
{
  "wallet": "0xA24d7E...",
  "level": 10,
  "gold": 1500,
  "character": "PUNKGIRL"
}
```

**Response:**

```json
{
  "success": true,
  "txHash": "0xabc123..."
}
```

---

### 📥 GET `/api/data`

Fetches all player records stored on-chain.

**Sample response:**

```json
{
  "totalPlayers": 2,
  "players": [
    {
      "wallet": "0xA24d7E...",
      "level": 10,
      "gold": 1500,
      "character": "PUNKGIRL"
    },
    {
      "wallet": "0x89a88F...",
      "level": 8,
      "gold": 970,
      "character": "NERD"
    }
  ]
}
```

---

## 🪙 dream-chain.js

RPC configuration for Somnia Dream Testnet:

```js
const { defineChain } = require("viem");

const dreamChain = defineChain({
  id: 50312,
  name: "Somnia Dream",
  network: "somnia-dream",
  nativeCurrency: { name: "STT", symbol: "STT", decimals: 18 },
  rpcUrls: { default: { http: ["https://dream-rpc.somnia.network"] } },
});

module.exports = { dreamChain };
```

---

## 🧠 Unity Integration Example

Unity can send gameplay data to this backend using:

- POST `/api/publish` for real-time data updates  
- GET `/api/data` for leaderboard or history  
- AI agents built on SDS for player analytics  

Unity C# sample:

```csharp
using UnityEngine.Networking;

StartCoroutine(SendData("0xA24d7E...", 10, 1500, "Knight"));

IEnumerator SendData(string wallet, int level, int gold, string character)
{
    var json = JsonUtility.ToJson(new {
        wallet = wallet,
        level = level,
        gold = gold,
        character = character
    });

    var req = new UnityWebRequest("http://localhost:3000/api/publish", "POST");
    byte[] bodyRaw = System.Text.Encoding.UTF8.GetBytes(json);
    req.uploadHandler = new UploadHandlerRaw(bodyRaw);
    req.downloadHandler = new DownloadHandlerBuffer();
    req.SetRequestHeader("Content-Type", "application/json");

    yield return req.SendWebRequest();
    Debug.Log("Server Response: " + req.downloadHandler.text);
}
```

---

## 🧰 Dependencies

| Package                   | Description |
|--------------------------|-------------|
| **express**              | Web server framework |
| **@somnia-chain/streams** | Somnia Data Stream SDK |
| **viem**                 | Blockchain RPC interface |
| **cors**                 | Cross-origin communication for Unity/web |
| **dotenv**               | Environment variable loader |

---

## 🌐 Additional Info

- **RPC:** `https://dream-rpc.somnia.network`
- **Chain ID:** `50312`
- **Token:** `STT`
- **Docs:** https://docs.somnia.network  

---

## ✨ Author

**@Langsky302**  
**Project:** Game Data Backend with SDS  
**Built with:** 💙 Node.js + Express + Somnia Data Stream SDK
