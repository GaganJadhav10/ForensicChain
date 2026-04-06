/**
 * client/src/pages/VerifyPage.js
 * Verify evidence integrity: hash file → compare with blockchain record
 */

import React, { useState, useRef } from "react";
import Layout from "../components/Layout";
import { Card, Alert, Button, Input } from "../components/UI";
import { useWeb3 } from "../context/Web3Context";
import { generateFileHash, verifyEvidenceHash, fetchEvidence } from "../utils/web3";

export default function VerifyPage() {
  const { account } = useWeb3();
  const fileInputRef = useRef();

  const [file,       setFile]       = useState(null);
  const [evidenceId, setEvidenceId] = useState("");
  const [fileHash,   setFileHash]   = useState("");
  const [result,     setResult]     = useState(null); // null | true | false
  const [record,     setRecord]     = useState(null);
  const [loading,    setLoading]    = useState(false);
  const [error,      setError]      = useState("");

  const handleFileChange = (e) => {
    const f = e.target.files[0];
    if (f) { setFile(f); setResult(null); setFileHash(""); setError(""); }
  };

  const handleVerify = async () => {
    if (!file)              { setError("Please select a file to verify."); return; }
    if (!evidenceId.trim()) { setError("Please enter the Evidence ID.");   return; }
    if (!account)           { setError("Connect MetaMask first.");          return; }

    setLoading(true);
    setError("");
    setResult(null);
    setRecord(null);

    try {
      // Generate hash of uploaded file
      const hash = await generateFileHash(file);
      setFileHash(hash);

      // Fetch blockchain record for display
      const ev = await fetchEvidence(evidenceId);
      setRecord(ev);

      // Compare hashes via smart contract
      const isValid = await verifyEvidenceHash(evidenceId, hash);
      setResult(isValid);
    } catch (err) {
      setError(err.message || "Verification failed. Check the Evidence ID.");
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setFile(null); setEvidenceId(""); setFileHash("");
    setResult(null); setRecord(null); setError("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <Layout>
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-100">Verify Evidence</h1>
          <p className="text-slate-500 mt-1">
            Upload a file and compare its hash against the blockchain record
          </p>
        </div>

        {!account && (
          <Alert type="warning" message="Connect MetaMask to verify evidence on-chain." />
        )}
        {error && <Alert type="error" message={error} onClose={() => setError("")} />}

        {/* Verification Result Banner */}
        {result !== null && (
          <div className={`mb-6 rounded-2xl p-6 text-center border-2 ${
            result
              ? "bg-green-900/30 border-green-500/60"
              : "bg-red-900/30   border-red-500/60"
          }`}>
            <div className="text-6xl mb-3">{result ? "✅" : "❌"}</div>
            <h2 className={`text-2xl font-bold mb-1 ${result ? "text-green-400" : "text-red-400"}`}>
              {result ? "Authentic" : "Tampered / Mismatch"}
            </h2>
            <p className={`text-sm ${result ? "text-green-300/70" : "text-red-300/70"}`}>
              {result
                ? "File hash matches the blockchain record. This evidence is authentic and unmodified."
                : "File hash does NOT match the blockchain record. The file may have been tampered with."}
            </p>
          </div>
        )}

        <div className="space-y-5">
          {/* Evidence ID */}
          <Card title="Evidence ID" icon="🆔">
            <Input
              placeholder="Enter Evidence ID (e.g., 1, 2, 3…)"
              value={evidenceId}
              onChange={e => setEvidenceId(e.target.value)}
              type="number"
              min="1"
            />
          </Card>

          {/* File Selection */}
          <Card title="Select File to Verify" icon="📂">
            <div
              onClick={() => fileInputRef.current?.click()}
              onDrop={e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) { setFile(f); setResult(null); }}}
              onDragOver={e => e.preventDefault()}
              className="border-2 border-dashed border-slate-600 hover:border-cyan-500/60 rounded-xl p-8 text-center cursor-pointer transition-colors group"
            >
              <input
                ref={fileInputRef}
                type="file"
                onChange={handleFileChange}
                className="hidden"
              />
              {file ? (
                <div>
                  <div className="text-4xl mb-2">📄</div>
                  <p className="text-slate-200 font-medium">{file.name}</p>
                  <p className="text-slate-500 text-xs mt-1">
                    {(file.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
              ) : (
                <div>
                  <div className="text-4xl mb-2 opacity-40 group-hover:opacity-70 transition-opacity">🔍</div>
                  <p className="text-slate-400">Drag & drop or click to select file</p>
                  <p className="text-slate-600 text-xs mt-1">Select the original evidence file to verify</p>
                </div>
              )}
            </div>
          </Card>

          {/* Hash Preview */}
          {fileHash && (
            <Card title="Computed File Hash" icon="#️⃣">
              <p className="font-mono text-xs break-all bg-slate-900/60 p-3 rounded-lg text-cyan-400">
                {fileHash}
              </p>
            </Card>
          )}

          {/* Blockchain Record */}
          {record && (
            <Card title="Blockchain Record" icon="⛓️">
              <div className="space-y-2">
                {[
                  { label: "Case ID",    value: record.caseId    },
                  { label: "Owner",      value: record.owner,    mono: true },
                  { label: "Timestamp",  value: record.timestamp },
                  { label: "Stored Hash", value: record.fileHash, mono: true },
                ].map(({ label, value, mono }) => (
                  <div key={label} className="flex flex-col sm:flex-row sm:items-center justify-between py-2 border-b border-slate-700/40 last:border-0 gap-1">
                    <span className="text-xs text-slate-500">{label}</span>
                    <span className={`text-xs text-slate-300 break-all ${mono ? "font-mono" : ""}`}>
                      {value}
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* Verify Button */}
          <Button
            onClick={handleVerify}
            loading={loading}
            disabled={!file || !evidenceId || !account}
            className="w-full justify-center py-3 text-base"
          >
            🔍 Verify Evidence Integrity
          </Button>

          {result !== null && (
            <Button onClick={reset} variant="secondary" className="w-full justify-center">
              Verify Another File
            </Button>
          )}
        </div>
      </div>
    </Layout>
  );
}
