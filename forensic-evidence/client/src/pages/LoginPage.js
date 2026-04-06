/**
 * client/src/pages/LoginPage.js
 * Role-based login page with modern card UI
 */

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Alert, Button, Input } from "../components/UI";

const ROLE_CARDS = [
  {
    role:        "Admin",
    icon:        "👑",
    description: "Full access: upload, verify, transfer, manage",
    username:    "admin",
    password:    "admin123",
    color:       "border-cyan-500/50 hover:border-cyan-400",
    badge:       "bg-cyan-500/20 text-cyan-300",
  },
  {
    role:        "Investigator",
    icon:        "🔬",
    description: "Upload and transfer evidence",
    username:    "investigator",
    password:    "invest123",
    color:       "border-green-500/50 hover:border-green-400",
    badge:       "bg-green-500/20 text-green-300",
  },
  {
    role:        "Viewer",
    icon:        "👁️",
    description: "Read-only access: view and verify",
    username:    "viewer",
    password:    "view123",
    color:       "border-amber-500/50 hover:border-amber-400",
    badge:       "bg-amber-500/20 text-amber-300",
  },
];

export default function LoginPage() {
  const { login }    = useAuth();
  const navigate     = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError]       = useState("");
  const [loading, setLoading]   = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      login(username, password);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Quick login by clicking a demo card
  const quickLogin = (u, p) => {
    setUsername(u);
    setPassword(p);
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center px-4">
      {/* Background effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-cyan-500/5 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-cyan-500 rounded-2xl mb-4 shadow-lg shadow-cyan-500/25">
            <span className="text-2xl font-bold text-slate-900">FC</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-100">ForensicChain</h1>
          <p className="text-slate-500 text-sm mt-1">Blockchain Evidence Management System</p>
        </div>

        {/* Login Form */}
        <div className="bg-slate-800/60 border border-slate-700/50 rounded-2xl p-6 backdrop-blur-sm">
          <h2 className="text-slate-200 font-semibold mb-5">Sign in to your account</h2>

          {error && <Alert type="error" message={error} onClose={() => setError("")} />}

          <form onSubmit={handleLogin} className="space-y-4">
            <Input
              label="Username"
              id="username"
              type="text"
              placeholder="Enter username"
              value={username}
              onChange={e => setUsername(e.target.value)}
              required
            />
            <Input
              label="Password"
              id="password"
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
            />
            <Button
              type="submit"
              loading={loading}
              className="w-full justify-center py-2.5"
            >
              Sign In
            </Button>
          </form>
        </div>

        {/* Demo Role Cards */}
        <div className="mt-6">
          <p className="text-xs text-slate-500 text-center mb-3">Quick login — click a role</p>
          <div className="grid grid-cols-3 gap-3">
            {ROLE_CARDS.map(({ role, icon, description, username: u, password: p, color, badge }) => (
              <button
                key={role}
                onClick={() => quickLogin(u, p)}
                className={`border bg-slate-800/40 rounded-xl p-3 text-left transition-all hover:bg-slate-800/80 hover:scale-105 ${color}`}
              >
                <div className="text-2xl mb-2">{icon}</div>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${badge}`}>
                  {role}
                </span>
                <p className="text-slate-500 text-xs mt-2 leading-snug">{description}</p>
              </button>
            ))}
          </div>
        </div>

        <p className="text-center text-xs text-slate-600 mt-6">
          Secured by Ethereum Sepolia Testnet · IPFS Storage
        </p>
      </div>
    </div>
  );
}
