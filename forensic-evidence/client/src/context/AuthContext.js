/**
 * client/src/context/AuthContext.js
 * Simple role-based authentication context (no JWT, no server)
 * Roles: Admin, Investigator, Viewer
 */

import React, { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext(null);

// Hardcoded demo users (in production, replace with backend auth)
const DEMO_USERS = [
  { username: "admin",        password: "admin123",  role: "Admin"        },
  { username: "investigator", password: "invest123", role: "Investigator" },
  { username: "viewer",       password: "view123",   role: "Viewer"       },
];

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore session from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem("forensic_user");
    if (saved) {
      try { setUser(JSON.parse(saved)); } catch {}
    }
    setLoading(false);
  }, []);

  const login = (username, password) => {
    const found = DEMO_USERS.find(
      u => u.username === username && u.password === password
    );
    if (!found) throw new Error("Invalid credentials");
    const userData = { username: found.username, role: found.role };
    setUser(userData);
    localStorage.setItem("forensic_user", JSON.stringify(userData));
    return userData;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("forensic_user");
  };

  // Role permission checks
  const canUpload  = () => ["Admin", "Investigator"].includes(user?.role);
  const canTransfer = () => ["Admin", "Investigator"].includes(user?.role);
  const isAdmin    = () => user?.role === "Admin";

  return (
    <AuthContext.Provider value={{ user, login, logout, canUpload, canTransfer, isAdmin, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
