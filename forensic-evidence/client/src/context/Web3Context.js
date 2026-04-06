/**
 * client/src/context/Web3Context.js
 * Global MetaMask / wallet state management
 */

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { connectWallet, shortenAddress } from "../utils/web3";

const Web3Context = createContext(null);

export function Web3Provider({ children }) {
  const [account,  setAccount]  = useState(null);
  const [signer,   setSigner]   = useState(null);
  const [connecting, setConnecting] = useState(false);
  const [error,    setError]    = useState("");

  // Auto-reconnect if already authorized
  useEffect(() => {
    if (window.ethereum) {
      window.ethereum.request({ method: "eth_accounts" }).then(accounts => {
        if (accounts.length > 0) handleConnect();
      });

      // Listen for account/network changes
      window.ethereum.on("accountsChanged", accounts => {
        if (accounts.length === 0) { setAccount(null); setSigner(null); }
        else handleConnect();
      });
      window.ethereum.on("chainChanged", () => window.location.reload());
    }
    return () => {
      window.ethereum?.removeAllListeners?.("accountsChanged");
      window.ethereum?.removeAllListeners?.("chainChanged");
    };
  }, []);

  const handleConnect = useCallback(async () => {
    setConnecting(true);
    setError("");
    try {
      const { signer: s, address } = await connectWallet();
      setSigner(s);
      setAccount(address);
    } catch (err) {
      setError(err.message);
    } finally {
      setConnecting(false);
    }
  }, []);

  const disconnect = () => {
    setAccount(null);
    setSigner(null);
  };

  return (
    <Web3Context.Provider value={{
      account,
      signer,
      connecting,
      error,
      shortAccount: shortenAddress(account),
      connect: handleConnect,
      disconnect,
    }}>
      {children}
    </Web3Context.Provider>
  );
}

export function useWeb3() {
  const ctx = useContext(Web3Context);
  if (!ctx) throw new Error("useWeb3 must be used within Web3Provider");
  return ctx;
}
