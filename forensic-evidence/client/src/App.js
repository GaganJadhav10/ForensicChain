/**
 * client/src/App.js
 * Root application with React Router v6 + context providers
 */

import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import { AuthProvider }  from "./context/AuthContext";
import { Web3Provider }  from "./context/Web3Context";
import ProtectedRoute    from "./components/ProtectedRoute";

import LoginPage    from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import UploadPage   from "./pages/UploadPage";
import EvidencePage from "./pages/EvidencePage";
import VerifyPage   from "./pages/VerifyPage";
import CustodyPage  from "./pages/CustodyPage";

export default function App() {
  return (
    <AuthProvider>
      <Web3Provider>
        <BrowserRouter>
          <Routes>
            {/* Public */}
            <Route path="/" element={<LoginPage />} />

            {/* Protected — all roles */}
            <Route path="/dashboard" element={
              <ProtectedRoute><DashboardPage /></ProtectedRoute>
            } />
            <Route path="/evidence" element={
              <ProtectedRoute><EvidencePage /></ProtectedRoute>
            } />
            <Route path="/verify" element={
              <ProtectedRoute><VerifyPage /></ProtectedRoute>
            } />
            <Route path="/custody" element={
              <ProtectedRoute><CustodyPage /></ProtectedRoute>
            } />

            {/* Admin + Investigator only */}
            <Route path="/upload" element={
              <ProtectedRoute allowedRoles={["Admin", "Investigator"]}>
                <UploadPage />
              </ProtectedRoute>
            } />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </Web3Provider>
    </AuthProvider>
  );
}
