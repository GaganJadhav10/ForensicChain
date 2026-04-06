/**
 * client/src/pages/UploadPage.js
 * Upload evidence: hash file → upload to IPFS → store on blockchain
 */

import React, { useState, useRef } from "react";
import axios from "axios";
import Layout from "../components/Layout";
import { Card, Alert, Button, Input } from "../components/UI";
import { useWeb3 } from "../context/Web3Context";
import { useAuth } from "../context/AuthContext";
import { generateFileHash, addEvidenceToChain } from "../utils/web3";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";
const IPFS_GATEWAY = process.env.REACT_APP_IPFS_GATEWAY || "https://gateway.pinata.cloud/ipfs/";

const STEPS = ["Select File", "Hash File", "Upload IPFS", "Record Blockchain", "Done ✅"];

export default function UploadPage() {
  const { signer, account } = useWeb3();
  const { canUpload }       = useAuth();

  const [file,     setFile]     = useState(null);
  const [caseId,   setCaseId]   = useState("");
  const [fileHash, setFileHash] = useState("");
  const [ipfsHash, setIpfsHash] = useState("");
  const [ipfsUrl,  setIpfsUrl]  = useState("");
  const [txHash,   setTxHash]   = useState("");
  const [evidenceId, setEvidenceId] = useState("");
  const [step,     setStep]     = useState(0); // 0=idle
  const [error,    setError]    = useState("");
  const [loading,  setLoading]  = useState(false);
  const [progress, setProgress] = useState("");
  const fileInputRef = useRef();

  if (!canUpload()) {
    return (
      <Layout>
        <Alert type="error" message="Access denied. Only Admins and Investigators can upload evidence." />
      </Layout>
    );
  }

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (selected) {
      setFile(selected);
      setFileHash("");
      setIpfsHash("");
      setTxHash("");
      setStep(1);
      setError("");
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const dropped = e.dataTransfer.files[0];
    if (dropped) {
      setFile(dropped);
      setStep(1);
      setError("");
    }
  };

  const handleUpload = async () => {
    if (!file)      { setError("Please select a file.");         return; }
    if (!caseId.trim()) { setError("Please enter a Case ID.");   return; }
    if (!account)   { setError("Connect MetaMask first.");       return; }
    if (!signer)    { setError("Wallet signer not ready.");      return; }

    setLoading(true);
    setError("");

    try {
      // ── Step 1: Generate SHA-256 hash ────────────────────────────────────
      setProgress("Generating SHA-256 hash…");
      setStep(2);
      const hash = await generateFileHash(file);
      setFileHash(hash);

      // ── Step 2: Upload to IPFS via backend ───────────────────────────────
      setProgress("Uploading to IPFS via Pinata…");
      setStep(3);
      const formData = new FormData();
      formData.append("file",   file);
      formData.append("caseId", caseId);

      const ipfsRes = await axios.post(`${API_URL}/upload`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      const { ipfsHash: cid, ipfsUrl: url } = ipfsRes.data;
      setIpfsHash(cid);
      setIpfsUrl(url);

      // ── Step 3: Write to blockchain ───────────────────────────────────────
      setProgress("Recording on Ethereum blockchain… (confirm in MetaMask)");
      setStep(4);
      const { txHash: tx, evidenceId: evId } = await addEvidenceToChain(signer, caseId, cid, hash);
      setTxHash(tx);
      setEvidenceId(evId);

      setStep(5);
      setProgress("");
    } catch (err) {
      console.error(err);
      setError(err?.response?.data?.error || err.message || "Upload failed");
      setStep(1);
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setFile(null); setCaseId(""); setFileHash(""); setIpfsHash("");
    setIpfsUrl(""); setTxHash(""); setEvidenceId(""); setStep(0); setError("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <Layout>
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-100">Upload Evidence</h1>
          <p className="text-slate-500 mt-1">Secure file hashing → IPFS → Ethereum blockchain</p>
        </div>

        {/* Progress Bar */}
        {step > 0 && (
          <div className="mb-6">
            <div className="flex justify-between text-xs text-slate-500 mb-2">
              {STEPS.map((s, i) => (
                <span key={i} className={step > i ? "text-cyan-400 font-medium" : ""}>{s}</span>
              ))}
            </div>
            <div className="h-1.5 bg-slate-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-cyan-500 rounded-full transition-all duration-700"
                style={{ width: `${Math.min((step / (STEPS.length - 1)) * 100, 100)}%` }}
              />
            </div>
          </div>
        )}

        {error && <Alert type="error" message={error} onClose={() => setError("")} />}

        {/* Success Panel */}
        {step === 5 ? (
          <Card className="border-green-500/40">
            <div className="text-center py-4">
              <div className="text-5xl mb-3">✅</div>
              <h2 className="text-xl font-bold text-green-400 mb-1">Evidence Recorded!</h2>
              <p className="text-slate-400 text-sm mb-6">
                Evidence #{evidenceId} has been immutably stored on the blockchain.
              </p>
            </div>

            <div className="space-y-3">
              {[
                { label: "Evidence ID",    value: `#${evidenceId}`,                icon: "🆔" },
                { label: "Case ID",        value: caseId,                           icon: "📁" },
                { label: "File Hash",      value: `${fileHash.slice(0,20)}…`,       icon: "#️⃣" },
                { label: "IPFS CID",       value: ipfsHash,                         icon: "☁️", link: ipfsUrl },
                { label: "TX Hash",        value: `${txHash.slice(0,20)}…`,         icon: "⛓️", link: `https://sepolia.etherscan.io/tx/${txHash}` },
              ].map(({ label, value, icon, link }) => (
                <div key={label} className="flex items-center justify-between py-2 border-b border-slate-700/50">
                  <span className="text-slate-400 text-sm flex items-center gap-2">
                    <span>{icon}</span>{label}
                  </span>
                  {link ? (
                    <a href={link} target="_blank" rel="noreferrer"
                      className="text-cyan-400 text-sm font-mono hover:underline truncate max-w-[200px]">
                      {value}
                    </a>
                  ) : (
                    <span className="text-slate-200 text-sm font-mono truncate max-w-[200px]">{value}</span>
                  )}
                </div>
              ))}
            </div>

            <Button onClick={reset} variant="secondary" className="w-full justify-center mt-6">
              Upload Another
            </Button>
          </Card>
        ) : (
          <div className="space-y-5">
            {/* File Drop Zone */}
            <Card title="Select Evidence File" icon="📁">
              <div
                onDrop={handleDrop}
                onDragOver={e => e.preventDefault()}
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-slate-600 hover:border-cyan-500/60 rounded-xl p-8 text-center cursor-pointer transition-colors group"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  onChange={handleFileChange}
                  className="hidden"
                  accept="image/*,video/*,.pdf,.doc,.docx,.txt"
                />
                {file ? (
                  <div>
                    <div className="text-4xl mb-2">📄</div>
                    <p className="text-slate-200 font-medium">{file.name}</p>
                    <p className="text-slate-500 text-xs mt-1">
                      {(file.size / 1024 / 1024).toFixed(2)} MB · {file.type || "Unknown type"}
                    </p>
                  </div>
                ) : (
                  <div>
                    <div className="text-4xl mb-2 opacity-40 group-hover:opacity-70 transition-opacity">☁️</div>
                    <p className="text-slate-400">Drag & drop or click to select file</p>
                    <p className="text-slate-600 text-xs mt-1">Images, videos, PDFs, documents (max 100 MB)</p>
                  </div>
                )}
              </div>
            </Card>

            {/* Case ID */}
            <Card title="Case Information" icon="📋">
              <Input
                label="Case ID"
                id="caseId"
                type="text"
                placeholder="e.g., CASE-2024-001"
                value={caseId}
                onChange={e => setCaseId(e.target.value)}
              />
              <p className="text-xs text-slate-500 mt-2">
                Use a consistent Case ID format across your organization.
              </p>
            </Card>

            {/* Hash Preview */}
            {fileHash && (
              <Card title="File Hash (SHA-256)" icon="#️⃣">
                <p className="font-mono text-xs text-cyan-400 break-all bg-slate-900/60 p-3 rounded-lg">
                  {fileHash}
                </p>
              </Card>
            )}

            {/* IPFS Preview */}
            {ipfsHash && (
              <Card title="IPFS Location" icon="☁️">
                <a href={ipfsUrl} target="_blank" rel="noreferrer"
                  className="text-cyan-400 text-sm hover:underline break-all">
                  {ipfsUrl}
                </a>
              </Card>
            )}

            {/* Progress text */}
            {progress && (
              <div className="flex items-center gap-3 text-sm text-cyan-300 bg-cyan-900/20 border border-cyan-500/30 rounded-lg px-4 py-3">
                <div className="w-4 h-4 border-2 border-cyan-500/40 border-t-cyan-400 rounded-full animate-spin flex-shrink-0" />
                {progress}
              </div>
            )}

            {/* Submit Button */}
            <Button
              onClick={handleUpload}
              loading={loading}
              disabled={!file || !caseId || !account}
              className="w-full justify-center py-3 text-base"
            >
              🔒 Hash, Upload & Record on Blockchain
            </Button>

            {!account && (
              <p className="text-center text-xs text-amber-400">⚠️ Connect MetaMask wallet to continue</p>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
}
