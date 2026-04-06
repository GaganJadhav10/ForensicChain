/**
 * client/src/utils/web3.js
 * Web3 / Ethers.js integration utilities
 * Handles MetaMask connection and contract interaction
 */

import { ethers } from "ethers";
import { CONTRACT_ADDRESS, CONTRACT_ABI } from './contractABI';

// ─── MetaMask Connection ──────────────────────────────────────────────────────

/**
 * Request MetaMask account access and return provider + signer + address
 */
export async function connectWallet() {
  if (!window.ethereum) {
    throw new Error("MetaMask not detected. Please install MetaMask.");
  }

  // Request account access
  const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });

  // Use ethers v6 BrowserProvider
  const provider = new ethers.BrowserProvider(window.ethereum);
  const signer   = await provider.getSigner();
  const address  = accounts[0];

  // Verify we're on Sepolia (chainId 11155111)
  const network = await provider.getNetwork();
  if (network.chainId !== 11155111n) {
    // Try to switch to Sepolia automatically
    try {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: "0xaa36a7" }],
      });
    } catch (switchErr) {
      // If Sepolia not added, prompt to add it
      if (switchErr.code === 4902) {
        await window.ethereum.request({
          method: "wallet_addEthereumChain",
          params: [{
            chainId:         "0xaa36a7",
            chainName:       "Sepolia Testnet",
            nativeCurrency:  { name: "SepoliaETH", symbol: "ETH", decimals: 18 },
            rpcUrls:         ["https://sepolia.infura.io/v3/"],
            blockExplorerUrls: ["https://sepolia.etherscan.io"],
          }],
        });
      } else {
        throw switchErr;
      }
    }
  }

  return { provider, signer, address };
}

/**
 * Get a read-only provider (no MetaMask needed)
 */
export function getReadProvider() {
  if (window.ethereum) {
    return new ethers.BrowserProvider(window.ethereum);
  }
  throw new Error("MetaMask required for read access");
}

// ─── Contract Helpers ─────────────────────────────────────────────────────────

/**
 * Returns a connected contract instance (write-enabled)
 */
export function getContract(signer) {
  if (!CONTRACT_ADDRESS) throw new Error("Contract address not set in .env");
  return new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
}

/**
 * Returns a read-only contract instance
 */
export async function getReadContract() {
  const provider = getReadProvider();
  if (!CONTRACT_ADDRESS) throw new Error("Contract address not set in .env");
  return new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider);
}

// ─── Evidence Functions ───────────────────────────────────────────────────────

/**
 * Add evidence to blockchain
 * @param {object} signer - ethers signer
 * @param {string} caseId
 * @param {string} ipfsHash
 * @param {string} fileHash
 * @returns {object} transaction receipt + evidence ID
 */
export async function addEvidenceToChain(signer, caseId, ipfsHash, fileHash) {
  const contract = getContract(signer);
  const tx       = await contract.addEvidence(caseId, ipfsHash, fileHash);
  const receipt  = await tx.wait();

  // Extract evidence ID from EvidenceAdded event
  const event = receipt.logs
    .map(log => { try { return contract.interface.parseLog(log); } catch { return null; } })
    .find(e => e?.name === "EvidenceAdded");

  const evidenceId = event ? event.args.evidenceId.toString() : null;
  return { receipt, evidenceId, txHash: receipt.hash };
}

/**
 * Fetch a single evidence record from blockchain
 */
export async function fetchEvidence(id) {
  const contract = await getReadContract();
  const result   = await contract.getEvidence(id);
  return {
    id:        result[0].toString(),
    caseId:    result[1],
    ipfsHash:  result[2],
    fileHash:  result[3],
    owner:     result[4],
    timestamp: new Date(Number(result[5]) * 1000).toLocaleString(),
    rawTimestamp: Number(result[5]),
  };
}

/**
 * Fetch all evidence records
 */
export async function fetchAllEvidence() {
  const contract = await getReadContract();
  const ids      = await contract.getAllEvidenceIds();
  const evidenceList = await Promise.all(
    ids.map(id => fetchEvidence(id.toString()))
  );
  return evidenceList;
}

/**
 * Transfer evidence ownership
 */
export async function transferEvidenceOwnership(signer, evidenceId, newOwner, reason) {
  const contract = getContract(signer);
  const tx       = await contract.transferOwnership(evidenceId, newOwner, reason);
  const receipt  = await tx.wait();
  return { receipt, txHash: receipt.hash };
}

/**
 * Get chain of custody for an evidence item
 */
export async function getCustodyHistory(evidenceId) {
  const contract = await getReadContract();
  const result   = await contract.getCustodyHistory(evidenceId);

  const history = [];
  for (let i = 0; i < result[0].length; i++) {
    history.push({
      from:      result[0][i],
      to:        result[1][i],
      timestamp: new Date(Number(result[2][i]) * 1000).toLocaleString(),
      reason:    result[3][i],
    });
  }
  return history;
}

/**
 * Verify evidence by comparing file hash against blockchain
 */
export async function verifyEvidenceHash(evidenceId, fileHash) {
  const contract = await getReadContract();
  return await contract.verifyEvidence(evidenceId, fileHash);
}

/**
 * Get total evidence count
 */
export async function getTotalEvidence() {
  const contract = await getReadContract();
  const total    = await contract.getTotalEvidence();
  return Number(total);
}

// ─── Utility ──────────────────────────────────────────────────────────────────

/**
 * Generate SHA-256 hash of a file in the browser (no server needed)
 * @param {File} file - browser File object
 * @returns {string} hex hash string
 */
export async function generateFileHash(file) {
  const buffer      = await file.arrayBuffer();
  const hashBuffer  = await crypto.subtle.digest("SHA-256", buffer);
  const hashArray   = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Shorten wallet address for display
 */
export function shortenAddress(address) {
  if (!address) return "";
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}
