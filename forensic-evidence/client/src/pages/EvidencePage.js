/**
 * client/src/pages/EvidencePage.js
 * Evidence Dashboard: list all blockchain evidence records
 */

import React, { useState, useEffect } from "react";
import Layout from "../components/Layout";
import { Card, Alert, Button, Badge, EmptyState, Input } from "../components/UI";
import { useWeb3 } from "../context/Web3Context";
import { fetchAllEvidence, shortenAddress } from "../utils/web3";

const IPFS_GATEWAY = process.env.REACT_APP_IPFS_GATEWAY || "https://gateway.pinata.cloud/ipfs/";

export default function EvidencePage() {
  const { account } = useWeb3();
  const [evidenceList, setEvidenceList] = useState([]);
  const [filtered,     setFiltered]     = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState("");
  const [search,       setSearch]       = useState("");
  const [selected,     setSelected]     = useState(null);

  useEffect(() => { if (account) loadEvidence(); }, [account]);

  useEffect(() => {
    const q = search.toLowerCase();
    setFiltered(
      evidenceList.filter(e =>
        e.caseId.toLowerCase().includes(q) ||
        e.id.toString().includes(q) ||
        e.owner.toLowerCase().includes(q)
      )
    );
  }, [search, evidenceList]);

  async function loadEvidence() {
    setLoading(true);
    setError("");
    try {
      const data = await fetchAllEvidence();
      setEvidenceList(data.reverse()); // Newest first
      setFiltered(data);
    } catch (err) {
      setError("Failed to load evidence from blockchain. " + err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Layout>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Evidence Registry</h1>
          <p className="text-slate-500 mt-1">
            {evidenceList.length} record{evidenceList.length !== 1 ? "s" : ""} on blockchain
          </p>
        </div>
        <Button onClick={loadEvidence} variant="secondary" loading={loading}>
          ↻ Refresh
        </Button>
      </div>

      {!account && (
        <Alert type="warning" message="Connect MetaMask to load evidence from blockchain." />
      )}
      {error && <Alert type="error" message={error} onClose={() => setError("")} />}

      {/* Search */}
      {evidenceList.length > 0 && (
        <div className="mb-4">
          <Input
            placeholder="🔍  Search by Case ID, Evidence ID, or wallet address…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      )}

      {/* Loading */}
      {loading ? (
        <div className="flex items-center justify-center py-24">
          <div className="text-center">
            <div className="w-10 h-10 border-2 border-cyan-500/30 border-t-cyan-400 rounded-full animate-spin mx-auto mb-4" />
            <p className="text-slate-500 text-sm">Loading from blockchain…</p>
          </div>
        </div>
      ) : filtered.length === 0 ? (
        <Card>
          <EmptyState
            icon={search ? "🔍" : "📂"}
            title={search ? "No results found" : "No evidence uploaded yet"}
            description={search ? "Try a different search term" : "Upload evidence to see it here"}
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {/* Table Header */}
          <div className="hidden md:grid grid-cols-6 gap-4 px-4 text-xs text-slate-500 font-medium uppercase tracking-wider">
            <span>ID</span>
            <span>Case ID</span>
            <span className="col-span-2">Owner</span>
            <span>Timestamp</span>
            <span>Actions</span>
          </div>

          {/* Evidence Rows */}
          {filtered.map(ev => (
            <div
              key={ev.id}
              className="bg-slate-800/60 border border-slate-700/50 rounded-xl overflow-hidden"
            >
              <div className="grid grid-cols-1 md:grid-cols-6 gap-3 md:gap-4 p-4 items-center">
                {/* ID */}
                <div>
                  <span className="md:hidden text-xs text-slate-500">ID: </span>
                  <span className="inline-flex items-center justify-center w-8 h-8 bg-cyan-500/20 text-cyan-400 text-xs font-bold rounded-lg">
                    #{ev.id}
                  </span>
                </div>

                {/* Case ID */}
                <div>
                  <span className="md:hidden text-xs text-slate-500 block">Case</span>
                  <Badge color="cyan">{ev.caseId}</Badge>
                </div>

                {/* Owner */}
                <div className="col-span-2">
                  <span className="md:hidden text-xs text-slate-500 block">Owner</span>
                  <span className="font-mono text-xs text-slate-300">{ev.owner}</span>
                </div>

                {/* Timestamp */}
                <div>
                  <span className="md:hidden text-xs text-slate-500 block">Time</span>
                  <span className="text-xs text-slate-400">{ev.timestamp}</span>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <button
                    onClick={() => setSelected(selected?.id === ev.id ? null : ev)}
                    className="text-xs bg-slate-700 hover:bg-slate-600 text-slate-300 px-3 py-1.5 rounded-lg transition-colors"
                  >
                    {selected?.id === ev.id ? "Hide" : "Details"}
                  </button>
                  <a
                    href={`${IPFS_GATEWAY}${ev.ipfsHash}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-400 px-3 py-1.5 rounded-lg transition-colors"
                  >
                    IPFS ↗
                  </a>
                </div>
              </div>

              {/* Expanded Details */}
              {selected?.id === ev.id && (
                <div className="border-t border-slate-700/50 px-4 py-4 bg-slate-900/40">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-3">
                      <DetailRow label="Evidence ID" value={`#${ev.id}`} />
                      <DetailRow label="Case ID"     value={ev.caseId} />
                      <DetailRow label="Owner"       value={ev.owner} mono />
                      <DetailRow label="Timestamp"   value={ev.timestamp} />
                    </div>
                    <div className="space-y-3">
                      <div>
                        <p className="text-xs text-slate-500 mb-1">File Hash (SHA-256)</p>
                        <p className="font-mono text-xs text-green-400 break-all bg-slate-900/60 p-2 rounded">
                          {ev.fileHash}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500 mb-1">IPFS CID</p>
                        <a
                          href={`${IPFS_GATEWAY}${ev.ipfsHash}`}
                          target="_blank"
                          rel="noreferrer"
                          className="font-mono text-xs text-cyan-400 hover:underline break-all"
                        >
                          {ev.ipfsHash}
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </Layout>
  );
}

function DetailRow({ label, value, mono }) {
  return (
    <div>
      <p className="text-xs text-slate-500">{label}</p>
      <p className={`text-sm text-slate-200 ${mono ? "font-mono break-all" : ""}`}>{value}</p>
    </div>
  );
}
