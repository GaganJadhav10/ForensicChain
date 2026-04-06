/**
 * client/src/components/Navbar.js
 */

import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth }  from "../context/AuthContext";
import { useWeb3 }  from "../context/Web3Context";
import { Badge }    from "./UI";

const NAV_LINKS = [
  { path: "/dashboard",  label: "Dashboard", icon: "⚡" },
  { path: "/upload",     label: "Upload",    icon: "📤" },
  { path: "/evidence",   label: "Evidence",  icon: "🗃️"  },
  { path: "/verify",     label: "Verify",    icon: "🔍" },
  { path: "/custody",    label: "Custody",   icon: "🔗" },
];

const ROLE_COLORS = { Admin: "cyan", Investigator: "green", Viewer: "amber" };

export default function Navbar() {
  const { user, logout }                      = useAuth();
  const { account, shortAccount, connect, connecting } = useWeb3();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate("/"); };

  return (
    <nav className="sticky top-0 z-50 bg-slate-900/80 backdrop-blur-xl border-b border-slate-700/50">
      <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-16">
        {/* Brand */}
        <Link to="/dashboard" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 bg-cyan-500 rounded-lg flex items-center justify-center text-slate-900 font-bold text-sm group-hover:scale-110 transition-transform">
            FC
          </div>
          <span className="font-semibold text-slate-100 hidden sm:block">ForensicChain</span>
        </Link>

        {/* Nav Links */}
        <div className="flex items-center gap-1">
          {NAV_LINKS.map(({ path, label, icon }) => (
            <Link
              key={path}
              to={path}
              className={`px-3 py-1.5 rounded-lg text-sm flex items-center gap-1.5 transition-colors
                ${location.pathname === path
                  ? "bg-cyan-500/20 text-cyan-300"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800"}`}
            >
              <span className="hidden sm:inline">{icon}</span>
              <span className="hidden md:inline">{label}</span>
            </Link>
          ))}
        </div>

        {/* Right Side */}
        <div className="flex items-center gap-3">
          {/* MetaMask Button */}
          {account ? (
            <div className="flex items-center gap-2 bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5">
              <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              <span className="text-xs text-slate-300 font-mono">{shortAccount}</span>
            </div>
          ) : (
            <button
              onClick={connect}
              disabled={connecting}
              className="flex items-center gap-1.5 bg-orange-500/20 hover:bg-orange-500/30 border border-orange-500/40 text-orange-300 text-xs px-3 py-1.5 rounded-lg transition-colors"
            >
              🦊 {connecting ? "Connecting…" : "Connect"}
            </button>
          )}

          {/* User & Role */}
          {user && (
            <div className="flex items-center gap-2">
              <Badge color={ROLE_COLORS[user.role] || "slate"}>{user.role}</Badge>
              <button
                onClick={handleLogout}
                className="text-xs text-slate-500 hover:text-red-400 transition-colors"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
