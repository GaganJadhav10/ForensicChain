/**
 * server/index.js
 * Express backend for the Forensic Evidence Management System
 * Handles IPFS uploads via Pinata API
 */

const express    = require("express");
const cors       = require("cors");
const multer     = require("multer");
const axios      = require("axios");
const FormData   = require("form-data");
const dotenv     = require("dotenv");

dotenv.config();

const app  = express();
const PORT = process.env.PORT || 5000;

// ─── Middleware ────────────────────────────────────────────────────────────────
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:3000" }));
app.use(express.json());

// Multer: store uploaded files in memory (buffer) — we forward them to Pinata
const storage = multer.memoryStorage();
const upload  = multer({
  storage,
  limits: { fileSize: 100 * 1024 * 1024 }, // 100 MB max
});

// ─── Health Check ─────────────────────────────────────────────────────────────
app.get("/", (req, res) => {
  res.json({ status: "ok", message: "ForensicChain API is running 🔗" });
});

// ─── Upload to IPFS via Pinata ─────────────────────────────────────────────────
/**
 * POST /upload
 * Accepts a multipart file, forwards it to Pinata, returns IPFS CID
 */
app.post("/upload", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file provided" });
    }

    const { originalname, buffer, mimetype } = req.file;
    const { caseId } = req.body;

    // Build FormData for Pinata
    const formData = new FormData();
    formData.append("file", buffer, {
      filename:    originalname,
      contentType: mimetype,
    });

    // Optional: add metadata so file is searchable in Pinata dashboard
    const metadata = JSON.stringify({
      name: `ForensicEvidence_${caseId || "unknown"}_${Date.now()}`,
      keyvalues: {
        caseId:   caseId || "unknown",
        system:   "ForensicChain",
        uploadedAt: new Date().toISOString(),
      },
    });
    formData.append("pinataMetadata", metadata);

    const pinataOptions = JSON.stringify({ cidVersion: 0 });
    formData.append("pinataOptions", pinataOptions);

    // Send to Pinata
    const pinataRes = await axios.post(
      "https://api.pinata.cloud/pinning/pinFileToIPFS",
      formData,
      {
        maxBodyLength: Infinity,
        headers: {
          ...formData.getHeaders(),
          pinata_api_key:        process.env.PINATA_API_KEY,
          pinata_secret_api_key: process.env.PINATA_SECRET_KEY,
        },
      }
    );

    const { IpfsHash, PinSize, Timestamp } = pinataRes.data;

    return res.json({
      success:  true,
      ipfsHash: IpfsHash,
      ipfsUrl:  `https://gateway.pinata.cloud/ipfs/${IpfsHash}`,
      size:     PinSize,
      timestamp: Timestamp,
    });

  } catch (err) {
    console.error("Pinata upload error:", err?.response?.data || err.message);
    return res.status(500).json({
      error:   "IPFS upload failed",
      details: err?.response?.data || err.message,
    });
  }
});

// ─── Optional: Get pinned files list from Pinata (for caching evidence list) ──
/**
 * GET /evidence/pinned
 * Returns list of files pinned under this Pinata account
 */
app.get("/evidence/pinned", async (req, res) => {
  try {
    const response = await axios.get(
      "https://api.pinata.cloud/data/pinList?status=pinned&pageLimit=100",
      {
        headers: {
          pinata_api_key:        process.env.PINATA_API_KEY,
          pinata_secret_api_key: process.env.PINATA_SECRET_KEY,
        },
      }
    );
    return res.json({ success: true, data: response.data });
  } catch (err) {
    return res.status(500).json({ error: "Failed to fetch pinned files" });
  }
});

// ─── Error Handler ─────────────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: "Internal server error" });
});

// ─── Start Server ──────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🔗 ForensicChain API Server`);
  console.log(`   Running on http://localhost:${PORT}`);
  console.log(`   Pinata key: ${process.env.PINATA_API_KEY ? "✅ Set" : "❌ Missing"}\n`);
});
