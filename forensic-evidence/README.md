# 🔗 ForensicChain — Blockchain-Based Evidence Management System

A production-ready forensic evidence management system built with **React**, **Solidity**, **IPFS (Pinata)**, and **Ethers.js** on the **Ethereum Sepolia Testnet**.

---

## 📁 Project Structure

```
forensic-evidence/
├── contracts/
│   └── EvidenceChain.sol          # Solidity smart contract
│
├── server/
│   ├── index.js                   # Express backend (Pinata IPFS proxy)
│   ├── package.json
│   └── .env.example               # Backend env template
│
└── client/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   ├── Layout.js          # Page wrapper with navbar
    │   │   ├── Navbar.js          # Top navigation bar
    │   │   ├── ProtectedRoute.js  # Auth + role guard
    │   │   └── UI.js              # Shared UI components (Button, Card, Alert…)
    │   ├── context/
    │   │   ├── AuthContext.js     # Role-based auth state
    │   │   └── Web3Context.js     # MetaMask / wallet state
    │   ├── pages/
    │   │   ├── LoginPage.js       # Login with role cards
    │   │   ├── DashboardPage.js   # Stats + quick actions
    │   │   ├── UploadPage.js      # Upload evidence workflow
    │   │   ├── EvidencePage.js    # Evidence registry table
    │   │   ├── VerifyPage.js      # Integrity verification
    │   │   └── CustodyPage.js     # Chain of custody + transfer
    │   ├── utils/
    │   │   ├── contractABI.js     # Contract ABI + address
    │   │   └── web3.js            # Ethers.js helpers
    │   ├── App.js                 # Router + providers
    │   ├── index.js
    │   └── index.css              # Tailwind imports
    ├── package.json
    ├── tailwind.config.js
    └── .env.example               # Frontend env template
```

---

## ✅ Prerequisites

Install these before starting:

| Tool | Version | Link |
|------|---------|------|
| Node.js | v18+ | https://nodejs.org |
| MetaMask | Latest | https://metamask.io |
| Remix IDE | Web | https://remix.ethereum.org |
| Pinata Account | Free | https://app.pinata.cloud |

---

## 🚀 Step-by-Step Setup

### Step 1 — Get Sepolia Test ETH

You need fake ETH on the Sepolia testnet to pay for transactions.

1. Open MetaMask → switch network to **Sepolia Testnet**
   - If not visible: Settings → Advanced → Show Test Networks ✓
2. Visit a faucet and paste your wallet address:
   - https://sepoliafaucet.com
   - https://faucet.sepolia.dev
3. Wait ~30 seconds for ETH to arrive

---

### Step 2 — Deploy Smart Contract on Remix

1. Open **https://remix.ethereum.org**
2. In the file explorer, create a new file: `EvidenceChain.sol`
3. Paste the entire content of `contracts/EvidenceChain.sol`
4. Go to the **Solidity Compiler** tab (hammer icon):
   - Compiler: `0.8.19`
   - Click **Compile EvidenceChain.sol**
5. Go to the **Deploy & Run** tab (Ethereum icon):
   - Environment: **Injected Provider - MetaMask**
   - MetaMask will pop up → connect your Sepolia wallet
   - Contract: select `EvidenceChain`
   - Click **Deploy** → confirm in MetaMask
6. After deployment, copy the **contract address** from "Deployed Contracts" section
   - It looks like: `0xABC123...`

---

### Step 3 — Get Pinata API Keys

1. Sign up at https://app.pinata.cloud (free tier works)
2. Go to **API Keys** → click **+ New Key**
3. Enable: `pinFileToIPFS`, `pinList`
4. Copy your **API Key** and **Secret API Key**

---

### Step 4 — Set Up Backend

```bash
# Navigate to server folder
cd forensic-evidence/server

# Install dependencies
npm install

# Create .env file from template
cp .env.example .env
```

Edit `server/.env`:
```env
PINATA_API_KEY=your_actual_api_key_here
PINATA_SECRET_KEY=your_actual_secret_key_here
PORT=5000
CLIENT_URL=http://localhost:3000
```

Start the backend:
```bash
# Development (auto-restart)
npm run dev

# Or production
npm start
```

You should see:
```
🔗 ForensicChain API Server
   Running on http://localhost:5000
   Pinata key: ✅ Set
```

---

### Step 5 — Set Up Frontend

```bash
# Navigate to client folder
cd forensic-evidence/client

# Install dependencies
npm install

# Create .env file from template
cp .env.example .env
```

Edit `client/.env`:
```env
# Paste your deployed contract address from Step 2
REACT_APP_CONTRACT_ADDRESS=0xYourContractAddressHere

# Backend URL (keep as-is for local dev)
REACT_APP_API_URL=http://localhost:5000

# IPFS gateway (Pinata public gateway)
REACT_APP_IPFS_GATEWAY=https://gateway.pinata.cloud/ipfs/
```

Start the frontend:
```bash
npm start
```

App opens at **http://localhost:3000**

---

## 🔐 Login Credentials

| Role | Username | Password | Permissions |
|------|----------|----------|-------------|
| Admin | `admin` | `admin123` | Full access |
| Investigator | `investigator` | `invest123` | Upload + Transfer |
| Viewer | `viewer` | `view123` | Read + Verify only |

You can also click the role cards on the login page to auto-fill credentials.

---

## 🦊 Connect MetaMask

1. Log in to the app
2. Click **🦊 Connect** in the top navbar
3. MetaMask popup → select your Sepolia wallet account → **Connect**
4. If prompted to switch networks, click **Switch to Sepolia**
5. Your address appears as `0x1234...abcd` with a green dot

---

## 📤 Upload Evidence Workflow

1. Log in as **Admin** or **Investigator**
2. Go to **Upload** page
3. Drag & drop or select a file (image, video, PDF, doc)
4. Enter a **Case ID** (e.g., `CASE-2024-001`)
5. Click **🔒 Hash, Upload & Record on Blockchain**
6. The system will:
   - Generate SHA-256 hash in your browser
   - Upload file to IPFS via Pinata
   - Call `addEvidence()` on the smart contract
   - MetaMask will ask you to confirm the transaction
7. After confirmation, you'll see the Evidence ID, IPFS link, and TX hash

---

## 🔍 Verify Evidence

1. Go to **Verify** page
2. Enter the **Evidence ID** (e.g., `1`)
3. Upload the same file you want to verify
4. Click **Verify Evidence Integrity**
5. Result:
   - ✅ **Authentic** — hash matches blockchain (file is unmodified)
   - ❌ **Tampered** — hash mismatch (file has been altered)

---

## 🔁 Chain of Custody Transfer

1. Go to **Custody** page
2. Enter Evidence ID, new owner wallet address, and reason
3. Click **Transfer Ownership**
4. Confirm in MetaMask
5. View full transfer history by entering an Evidence ID in the right panel

---

## 🌐 Smart Contract Functions Reference

| Function | Type | Description |
|----------|------|-------------|
| `addEvidence(caseId, ipfsHash, fileHash)` | Write | Add new evidence record |
| `getEvidence(id)` | Read | Get evidence by ID |
| `transferOwnership(id, newOwner, reason)` | Write | Transfer custody |
| `getCustodyHistory(id)` | Read | Get full transfer log |
| `verifyEvidence(id, fileHash)` | Read | Verify file hash |
| `getTotalEvidence()` | Read | Count all evidence |
| `getAllEvidenceIds()` | Read | List all IDs |

---

## 🔧 Troubleshooting

| Problem | Solution |
|---------|----------|
| MetaMask not connecting | Make sure you're on Sepolia network |
| Transaction failing | Check you have Sepolia ETH (use faucet) |
| IPFS upload failing | Verify Pinata API keys in server `.env` |
| Contract not found | Check `REACT_APP_CONTRACT_ADDRESS` in client `.env` |
| "Not the owner" error | Only the current evidence owner can transfer |
| CORS error | Make sure backend is running on port 5000 |

---

## 📜 Events Emitted by Contract

```solidity
// When evidence is uploaded
event EvidenceAdded(
    uint256 indexed evidenceId,
    string  indexed caseId,
    address indexed uploadedBy,
    string  ipfsHash,
    string  fileHash,
    uint256 timestamp
);

// When ownership is transferred
event OwnershipTransferred(
    uint256 indexed evidenceId,
    address indexed from,
    address indexed to,
    string  reason,
    uint256 timestamp
);
```

---

## 🏗️ Tech Stack Summary

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + React Router v6 + Tailwind CSS |
| Blockchain | Solidity 0.8.19 → Ethereum Sepolia Testnet |
| Web3 | Ethers.js v6 + MetaMask |
| IPFS | Pinata API (pinning service) |
| Backend | Node.js + Express.js + Multer |
| File Hashing | Web Crypto API (SHA-256, browser-native) |

---

## 🎓 College Project Notes

- The system uses **Sepolia testnet** so no real ETH is needed
- Evidence hashes are **permanently immutable** once on-chain
- The SHA-256 hash is generated **entirely in the browser** — the file never needs to be sent to the server for hashing
- IPFS ensures **decentralized, censorship-resistant** file storage
- All transfers are **on-chain**, creating an audit trail that cannot be deleted

---

*Built for Blockchain Development course — demonstrating real-world smart contract integration*
