/**
 * client/src/pages/CustodyPage.js
 * Chain of Custody: transfer ownership + view full transfer history
 */

import React, { useState } from "react";
import Layout from "../components/Layout";
import { Card, Alert, Button, Input, Badge } from "../components/UI";
import { useWeb3 } from "../context/Web3Context";
import { useAuth } from "../context/AuthContext";
import {
  getCustodyHistory,
  transferEvidenceOwnership,
  fetchEvidence,
} from "../utils/web3";

export default function CustodyPage() {
  const { signer, account } = useWeb3();
  const { canTransfer }     = useAuth();

  // Transfer form state
  const [transferId,  setTransferId]  = useState("");
  const [newOwner,    setNewOwner]    = useState("");
  const [reason,      setReason]      = useState("");
  const [txLoading,   setTxLoading]   = useState(false);
  const [txSuccess,   setTxSuccess]   = useState("");
  const [txError,     setTxError]     = useState("");

  // History viewer state
  const [historyId,   setHistoryId]   = useState("");
  const [history,     setHistory]     = useState([]);
  const [record,      setRecord]      = useState(null);
  const [histLoading, setHistLoading] = useState(false);
  const [histError,   setHistError]   = useState("");

  // ── Transfer Ownership ────────────────────────────────────────────────────
  const handleTransfer = async () => {
    if (!transferId || !newOwner || !reason) {
      setTxError("All fields are required."); return;
    }
    if (!account) { setTxError("Connect MetaMask first."); return; }
    if (!signer)  { setTxError("Wallet signer not ready."); return; }

    setTxLoading(true);
    setTxError("");
    setTxSuccess("");

    try {
      const { txHash } = await transferEvidenceOwnership(signer, transferId, newOwner, reason);
      setTxSuccess(`Ownership transferred! TX: ${txHash.slice(0, 20)}…`);
      setTransferId(""); setNewOwner(""); setReason("");
    } catch (err) {
      setTxError(err.message || "Transfer failed. Make sure you are the current owner.");
    } finally {
      setTxLoading(false);
    }
  };

  // ── Fetch Custody History ─────────────────────────────────────────────────
  const handleLoadHistory = async () => {
    if (!historyId) { setHistError("Enter an Evidence ID."); return; }
    if (!account)   { setHistError("Connect MetaMask first."); return; }

    setHistLoading(true);
    setHistError("");
    setHistory([]);
    setRecord(null);

    try {
      const [hist, ev] = await Promise.all([
        getCustodyHistory(historyId),
        fetchEvidence(historyId),
      ]);
      setHistory(hist);
      setRecord(ev);
    } catch (err) {
      setHistError(err.message || "Could not load custody history.");
    } finally {
      setHistLoading(false);
    }
  };

  return (
    <Layout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-100">Chain of Custody</h1>
        <p className="text-slate-500 mt-1">Transfer evidence ownership and view full custody history</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* ── Transfer Ownership Panel ───────────────────────────────────── */}
        <div className="space-y-4">
          <Card title="Transfer Ownership" icon="🔁">
            {!canTransfer() && (
              <Alert type="warning" message="Only Admins and Investigators can transfer evidence ownership." />
            )}
            {!account && (
              <Alert type="warning" message="Connect your MetaMask wallet to transfer ownership." />
            )}
            {txError   && <Alert type="error"   message={txError}   onClose={() => setTxError("")}   />}
            {txSuccess && <Alert type="success"  message={txSuccess} onClose={() => setTxSuccess("")} />}

            <div className="space-y-4">
              <Input
                label="Evidence ID"
                placeholder="e.g., 1"
                type="number"
                min="1"
                value={transferId}
                onChange={e => setTransferId(e.target.value)}
              />
              <Input
                label="New Owner Address"
                placeholder="0x..."
                value={newOwner}
                onChange={e => setNewOwner(e.target.value)}
                className="font-mono"
              />
              <div className="space-y-1">
                <label className="block text-sm text-slate-400">Reason for Transfer</label>
                <textarea
                  className="w-full bg-slate-900/60 border border-slate-700 rounded-lg px-3 py-2
                    text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500
                    focus:ring-1 focus:ring-cyan-500/40 transition-colors resize-none"
                  rows={3}
                  placeholder="e.g., Transferring to lead investigator for analysis"
                  value={reason}
                  onChange={e => setReason(e.target.value)}
                />
              </div>

              <Button
                onClick={handleTransfer}
                loading={txLoading}
                disabled={!canTransfer() || !account || !transferId || !newOwner || !reason}
                className="w-full justify-center py-2.5"
              >
                🔁 Transfer Ownership
              </Button>
            </div>
          </Card>

          {/* Warning */}
          <div className="bg-amber-900/20 border border-amber-500/30 rounded-xl p-4">
            <p className="text-amber-300 text-sm font-medium mb-1">⚠️ Important</p>
            <p className="text-amber-400/70 text-xs leading-relaxed">
              You must be the current owner of the evidence to transfer it.
              All transfers are permanently recorded on the blockchain and cannot be undone.
            </p>
          </div>
        </div>

        {/* ── Custody History Panel ───────────────────────────────────────── */}
        <div className="space-y-4">
          <Card title="View Custody History" icon="📜">
            {histError && <Alert type="error" message={histError} onClose={() => setHistError("")} />}

            <div className="flex gap-2 mb-4">
              <Input
                placeholder="Enter Evidence ID"
                type="number"
                min="1"
                value={historyId}
                onChange={e => setHistoryId(e.target.value)}
                className="flex-1"
              />
              <Button
                onClick={handleLoadHistory}
                loading={histLoading}
                disabled={!account}
                variant="secondary"
              >
                Load
              </Button>
            </div>

            {/* Evidence Record Summary */}
            {record && (
              <div className="bg-slate-900/60 rounded-xl p-4 mb-4 border border-slate-700/50">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-slate-500">Evidence #{record.id}</span>
                  <Badge color="cyan">{record.caseId}</Badge>
                </div>
                <p className="text-xs text-slate-400">
                  Current Owner: <span className="font-mono text-slate-200">{record.owner}</span>
                </p>
              </div>
            )}

            {/* Timeline */}
            {history.length > 0 ? (
              <div className="space-y-0">
                {history.map((entry, i) => (
                  <div key={i} className="flex gap-4">
                    {/* Timeline line */}
                    <div className="flex flex-col items-center">
                      <div className={`w-3 h-3 rounded-full mt-1 flex-shrink-0 ${
                        i === 0 ? "bg-cyan-400" : "bg-slate-600"
                      }`} />
                      {i < history.length - 1 && (
                        <div className="w-px flex-1 bg-slate-700 my-1" />
                      )}
                    </div>

                    {/* Entry */}
                    <div className={`pb-4 flex-1 ${i === history.length - 1 ? "pb-0" : ""}`}>
                      <div className="bg-slate-800/60 border border-slate-700/40 rounded-xl p-3">
                        <div className="flex items-center justify-between mb-2">
                          <span className={`text-xs font-medium ${
                            i === 0 ? "text-cyan-400" : "text-slate-400"
                          }`}>
                            {i === 0 ? "🔒 Initial Upload" : `🔁 Transfer #${i}`}
                          </span>
                          <span className="text-xs text-slate-600">{entry.timestamp}</span>
                        </div>

                        {entry.from !== "0x0000000000000000000000000000000000000000" && (
                          <p className="text-xs text-slate-500 mb-1">
                            From: <span className="font-mono text-slate-400">{entry.from}</span>
                          </p>
                        )}
                        <p className="text-xs text-slate-500 mb-1">
                          To: <span className="font-mono text-slate-300">{entry.to}</span>
                        </p>
                        <p className="text-xs text-slate-500 italic">
                          "{entry.reason}"
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : !histLoading && historyId && !histError ? (
              <div className="text-center py-6 text-slate-500 text-sm">
                <p className="text-2xl mb-2">📜</p>
                No history found
              </div>
            ) : !historyId ? (
              <div className="text-center py-6 text-slate-600 text-sm">
                Enter an Evidence ID to view its custody history
              </div>
            ) : null}
          </Card>
        </div>

      </div>
    </Layout>
  );
}
