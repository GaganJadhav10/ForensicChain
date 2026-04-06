/**
 * client/src/pages/DashboardPage.js
 * Main dashboard with stats and quick actions
 */

import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Layout from "../components/Layout";
import { StatCard, Card, Alert } from "../components/UI";
import { useAuth }  from "../context/AuthContext";
import { useWeb3 }  from "../context/Web3Context";
import { fetchAllEvidence, getTotalEvidence } from "../utils/web3";

export default function DashboardPage() {
  const { user, canUpload } = useAuth();
  const { account, connect, shortAccount } = useWeb3();

  const [stats, setStats]     = useState({ total: 0, cases: 0 });
  const [recent, setRecent]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState("");

  useEffect(() => {
    loadStats();
  }, [account]);

  async function loadStats() {
    if (!account) { setLoading(false); return; }
    setLoading(true);
    try {
      const evidence = await fetchAllEvidence();
      const uniqueCases = new Set(evidence.map(e => e.caseId)).size;
      setStats({ total: evidence.length, cases: uniqueCases });
      setRecent(evidence.slice(-3).reverse()); // Last 3 entries
    } catch (err) {
      setError("Could not load blockchain data. Make sure MetaMask is connected.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Layout>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-100">
          Welcome back, <span className="text-cyan-400">{user?.username}</span>
        </h1>
        <p className="text-slate-500 mt-1">
          {user?.role} · Forensic Evidence Management System
        </p>
      </div>

      {/* MetaMask Warning */}
      {!account && (
        <div className="mb-6 bg-orange-900/30 border border-orange-500/40 rounded-xl p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🦊</span>
            <div>
              <p className="text-orange-300 font-medium text-sm">MetaMask Not Connected</p>
              <p className="text-orange-400/70 text-xs">Connect your wallet to view blockchain stats</p>
            </div>
          </div>
          <button
            onClick={connect}
            className="bg-orange-500 hover:bg-orange-400 text-white text-xs px-4 py-2 rounded-lg font-medium transition-colors"
          >
            Connect Wallet
          </button>
        </div>
      )}

      {error && <Alert type="error" message={error} />}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          icon="🗃️"
          label="Total Evidence"
          value={loading ? "…" : stats.total}
          color="cyan"
        />
        <StatCard
          icon="📁"
          label="Active Cases"
          value={loading ? "…" : stats.cases}
          color="green"
        />
        <StatCard
          icon="🔗"
          label="Network"
          value="Sepolia"
          sub="Ethereum Testnet"
          color="purple"
        />
        <StatCard
          icon="👛"
          label="Your Wallet"
          value={account ? shortAccount : "Not connected"}
          sub={account ? "Connected" : "Disconnected"}
          color="amber"
        />
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {/* Actions Card */}
        <Card title="Quick Actions" icon="⚡">
          <div className="space-y-3">
            {canUpload() && (
              <Link
                to="/upload"
                className="flex items-center gap-3 p-3 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 rounded-lg transition-colors group"
              >
                <span className="text-xl">📤</span>
                <div>
                  <p className="text-slate-200 text-sm font-medium group-hover:text-cyan-300 transition-colors">
                    Upload Evidence
                  </p>
                  <p className="text-slate-500 text-xs">Add new evidence to blockchain</p>
                </div>
                <span className="ml-auto text-slate-600 group-hover:text-cyan-400 transition-colors">→</span>
              </Link>
            )}
            <Link
              to="/evidence"
              className="flex items-center gap-3 p-3 bg-slate-700/30 hover:bg-slate-700/50 border border-slate-700 rounded-lg transition-colors group"
            >
              <span className="text-xl">🗃️</span>
              <div>
                <p className="text-slate-200 text-sm font-medium">View Evidence List</p>
                <p className="text-slate-500 text-xs">Browse all recorded evidence</p>
              </div>
              <span className="ml-auto text-slate-600 group-hover:text-slate-400 transition-colors">→</span>
            </Link>
            <Link
              to="/verify"
              className="flex items-center gap-3 p-3 bg-slate-700/30 hover:bg-slate-700/50 border border-slate-700 rounded-lg transition-colors group"
            >
              <span className="text-xl">🔍</span>
              <div>
                <p className="text-slate-200 text-sm font-medium">Verify Evidence</p>
                <p className="text-slate-500 text-xs">Check file integrity against blockchain</p>
              </div>
              <span className="ml-auto text-slate-600 group-hover:text-slate-400 transition-colors">→</span>
            </Link>
          </div>
        </Card>

        {/* Recent Evidence */}
        <Card title="Recent Evidence" icon="🕐">
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="w-6 h-6 border-2 border-cyan-500/30 border-t-cyan-400 rounded-full animate-spin" />
            </div>
          ) : recent.length === 0 ? (
            <div className="text-center py-8 text-slate-500 text-sm">
              <p className="text-3xl mb-2">📂</p>
              {account ? "No evidence uploaded yet" : "Connect wallet to view"}
            </div>
          ) : (
            <div className="space-y-3">
              {recent.map(ev => (
                <div key={ev.id} className="flex items-center gap-3 p-3 bg-slate-700/20 rounded-lg">
                  <div className="w-8 h-8 bg-cyan-500/20 rounded-lg flex items-center justify-center text-cyan-400 text-xs font-bold">
                    #{ev.id}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-slate-200 text-sm font-medium truncate">{ev.caseId}</p>
                    <p className="text-slate-500 text-xs">{ev.timestamp}</p>
                  </div>
                </div>
              ))}
              <Link to="/evidence" className="block text-center text-xs text-cyan-400 hover:text-cyan-300 pt-1">
                View all evidence →
              </Link>
            </div>
          )}
        </Card>
      </div>

      {/* How It Works */}
      <Card title="How ForensicChain Works" icon="📖">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          {[
            { step: "1", icon: "📁", label: "Upload File", desc: "Select evidence file (image, video, document)" },
            { step: "2", icon: "#️⃣", label: "Hash Generated", desc: "SHA-256 hash computed in your browser" },
            { step: "3", icon: "☁️", label: "IPFS Storage", desc: "File uploaded to decentralized IPFS network" },
            { step: "4", icon: "⛓️", label: "Blockchain Record", desc: "Hash & metadata stored immutably on Ethereum" },
          ].map(({ step, icon, label, desc }) => (
            <div key={step} className="text-center p-4">
              <div className="w-10 h-10 mx-auto bg-cyan-500/20 rounded-full flex items-center justify-center text-xl mb-3">
                {icon}
              </div>
              <p className="text-slate-200 text-sm font-semibold">{label}</p>
              <p className="text-slate-500 text-xs mt-1">{desc}</p>
            </div>
          ))}
        </div>
      </Card>
    </Layout>
  );
}
