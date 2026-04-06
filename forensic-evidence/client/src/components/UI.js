/**
 * client/src/components/UI.js
 * Shared reusable UI components
 */

import React from "react";

// ─── Alert ────────────────────────────────────────────────────────────────────
export function Alert({ type = "info", message, onClose }) {
  if (!message) return null;

  const styles = {
    success: "bg-emerald-900/40 border-emerald-500 text-emerald-300",
    error:   "bg-red-900/40   border-red-500   text-red-300",
    info:    "bg-blue-900/40  border-blue-500  text-blue-300",
    warning: "bg-amber-900/40 border-amber-500 text-amber-300",
  };

  const icons = {
    success: "✅",
    error:   "❌",
    info:    "ℹ️",
    warning: "⚠️",
  };

  return (
    <div className={`flex items-start gap-3 border rounded-lg px-4 py-3 mb-4 text-sm ${styles[type]}`}>
      <span className="mt-0.5 text-base">{icons[type]}</span>
      <p className="flex-1">{message}</p>
      {onClose && (
        <button onClick={onClose} className="opacity-60 hover:opacity-100 text-base leading-none">×</button>
      )}
    </div>
  );
}

// ─── Spinner ──────────────────────────────────────────────────────────────────
export function Spinner({ size = "md", color = "cyan" }) {
  const sizes = { sm: "w-4 h-4", md: "w-6 h-6", lg: "w-10 h-10" };
  return (
    <div className={`${sizes[size]} border-2 border-${color}-500/30 border-t-${color}-400 rounded-full animate-spin`} />
  );
}

// ─── Button ───────────────────────────────────────────────────────────────────
export function Button({ children, onClick, disabled, loading, variant = "primary", className = "", type = "button" }) {
  const variants = {
    primary:   "bg-cyan-500 hover:bg-cyan-400 text-slate-900 font-semibold",
    secondary: "bg-slate-700 hover:bg-slate-600 text-slate-200 font-medium border border-slate-600",
    danger:    "bg-red-600   hover:bg-red-500   text-white font-semibold",
    ghost:     "bg-transparent hover:bg-slate-800 text-slate-300 border border-slate-700",
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-200
        ${variants[variant]} ${(disabled || loading) ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}
        ${className}`}
    >
      {loading && <Spinner size="sm" />}
      {children}
    </button>
  );
}

// ─── Card ─────────────────────────────────────────────────────────────────────
export function Card({ children, className = "", title, icon }) {
  return (
    <div className={`bg-slate-800/60 border border-slate-700/50 rounded-xl backdrop-blur-sm ${className}`}>
      {(title || icon) && (
        <div className="flex items-center gap-2 px-5 py-4 border-b border-slate-700/50">
          {icon && <span className="text-lg">{icon}</span>}
          {title && <h3 className="font-semibold text-slate-200">{title}</h3>}
        </div>
      )}
      <div className="p-5">{children}</div>
    </div>
  );
}

// ─── Badge ────────────────────────────────────────────────────────────────────
export function Badge({ children, color = "cyan" }) {
  const colors = {
    cyan:   "bg-cyan-500/20  text-cyan-300  border-cyan-500/40",
    green:  "bg-green-500/20 text-green-300 border-green-500/40",
    red:    "bg-red-500/20   text-red-300   border-red-500/40",
    amber:  "bg-amber-500/20 text-amber-300 border-amber-500/40",
    purple: "bg-purple-500/20 text-purple-300 border-purple-500/40",
    slate:  "bg-slate-500/20 text-slate-300 border-slate-500/40",
  };
  return (
    <span className={`inline-block px-2 py-0.5 text-xs font-medium rounded-full border ${colors[color]}`}>
      {children}
    </span>
  );
}

// ─── Input ────────────────────────────────────────────────────────────────────
export function Input({ label, id, error, className = "", ...props }) {
  return (
    <div className="space-y-1">
      {label && <label htmlFor={id} className="block text-sm text-slate-400">{label}</label>}
      <input
        id={id}
        className={`w-full bg-slate-900/60 border border-slate-700 rounded-lg px-3 py-2
          text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500
          focus:ring-1 focus:ring-cyan-500/40 transition-colors ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  );
}

// ─── Stat Card ────────────────────────────────────────────────────────────────
export function StatCard({ icon, label, value, sub, color = "cyan" }) {
  const colors = {
    cyan:   "text-cyan-400   bg-cyan-500/10",
    green:  "text-green-400  bg-green-500/10",
    purple: "text-purple-400 bg-purple-500/10",
    amber:  "text-amber-400  bg-amber-500/10",
  };
  return (
    <div className="bg-slate-800/60 border border-slate-700/50 rounded-xl p-5 flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${colors[color]}`}>
        {icon}
      </div>
      <div>
        <p className="text-2xl font-bold text-slate-100">{value}</p>
        <p className="text-sm text-slate-400">{label}</p>
        {sub && <p className="text-xs text-slate-500 mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

// ─── Empty State ──────────────────────────────────────────────────────────────
export function EmptyState({ icon = "📂", title, description }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="text-5xl mb-4 opacity-40">{icon}</div>
      <h3 className="text-slate-400 font-medium">{title}</h3>
      {description && <p className="text-slate-500 text-sm mt-1">{description}</p>}
    </div>
  );
}
