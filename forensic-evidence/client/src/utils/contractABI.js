/**
 * client/src/utils/contractABI.js
 * ABI for the EvidenceChain smart contract.
 * Re-generate this from Remix after compiling EvidenceChain.sol
 */

export const CONTRACT_ADDRESS = "0x9F19108d0322384c3D9Bd8943220E1Ef9D602E10";

export const CONTRACT_ABI = [
	{
		"inputs": [],
		"stateMutability": "nonpayable",
		"type": "constructor"
	},
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": true,
				"internalType": "uint256",
				"name": "evidenceId",
				"type": "uint256"
			},
			{
				"indexed": true,
				"internalType": "string",
				"name": "caseId",
				"type": "string"
			},
			{
				"indexed": true,
				"internalType": "address",
				"name": "uploadedBy",
				"type": "address"
			},
			{
				"indexed": false,
				"internalType": "string",
				"name": "ipfsHash",
				"type": "string"
			},
			{
				"indexed": false,
				"internalType": "string",
				"name": "fileHash",
				"type": "string"
			},
			{
				"indexed": false,
				"internalType": "uint256",
				"name": "timestamp",
				"type": "uint256"
			}
		],
		"name": "EvidenceAdded",
		"type": "event"
	},
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": true,
				"internalType": "uint256",
				"name": "evidenceId",
				"type": "uint256"
			},
			{
				"indexed": true,
				"internalType": "address",
				"name": "from",
				"type": "address"
			},
			{
				"indexed": true,
				"internalType": "address",
				"name": "to",
				"type": "address"
			},
			{
				"indexed": false,
				"internalType": "string",
				"name": "reason",
				"type": "string"
			},
			{
				"indexed": false,
				"internalType": "uint256",
				"name": "timestamp",
				"type": "uint256"
			}
		],
		"name": "OwnershipTransferred",
		"type": "event"
	},
	{
		"inputs": [
			{
				"internalType": "string",
				"name": "_caseId",
				"type": "string"
			},
			{
				"internalType": "string",
				"name": "_ipfsHash",
				"type": "string"
			},
			{
				"internalType": "string",
				"name": "_fileHash",
				"type": "string"
			}
		],
		"name": "addEvidence",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "newId",
				"type": "uint256"
			}
		],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "contractOwner",
		"outputs": [
			{
				"internalType": "address",
				"name": "",
				"type": "address"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "getAllEvidenceIds",
		"outputs": [
			{
				"internalType": "uint256[]",
				"name": "",
				"type": "uint256[]"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "_id",
				"type": "uint256"
			}
		],
		"name": "getCustodyHistory",
		"outputs": [
			{
				"internalType": "address[]",
				"name": "froms",
				"type": "address[]"
			},
			{
				"internalType": "address[]",
				"name": "tos",
				"type": "address[]"
			},
			{
				"internalType": "uint256[]",
				"name": "timestamps",
				"type": "uint256[]"
			},
			{
				"internalType": "string[]",
				"name": "reasons",
				"type": "string[]"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "_id",
				"type": "uint256"
			}
		],
		"name": "getEvidence",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "id",
				"type": "uint256"
			},
			{
				"internalType": "string",
				"name": "caseId",
				"type": "string"
			},
			{
				"internalType": "string",
				"name": "ipfsHash",
				"type": "string"
			},
			{
				"internalType": "string",
				"name": "fileHash",
				"type": "string"
			},
			{
				"internalType": "address",
				"name": "owner",
				"type": "address"
			},
			{
				"internalType": "uint256",
				"name": "timestamp",
				"type": "uint256"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "getTotalEvidence",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "_id",
				"type": "uint256"
			},
			{
				"internalType": "address",
				"name": "_newOwner",
				"type": "address"
			},
			{
				"internalType": "string",
				"name": "_reason",
				"type": "string"
			}
		],
		"name": "transferOwnership",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "_id",
				"type": "uint256"
			},
			{
				"internalType": "string",
				"name": "_fileHash",
				"type": "string"
			}
		],
		"name": "verifyEvidence",
		"outputs": [
			{
				"internalType": "bool",
				"name": "isValid",
				"type": "bool"
			}
		],
		"stateMutability": "view",
		"type": "function"
	}
];
[
  // addEvidence
  {
    "inputs": [
      { "internalType": "string", "name": "_caseId",   "type": "string" },
      { "internalType": "string", "name": "_ipfsHash", "type": "string" },
      { "internalType": "string", "name": "_fileHash", "type": "string" }
    ],
    "name": "addEvidence",
    "outputs": [{ "internalType": "uint256", "name": "newId", "type": "uint256" }],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  // getEvidence
  {
    "inputs": [{ "internalType": "uint256", "name": "_id", "type": "uint256" }],
    "name": "getEvidence",
    "outputs": [
      { "internalType": "uint256", "name": "id",        "type": "uint256" },
      { "internalType": "string",  "name": "caseId",    "type": "string"  },
      { "internalType": "string",  "name": "ipfsHash",  "type": "string"  },
      { "internalType": "string",  "name": "fileHash",  "type": "string"  },
      { "internalType": "address", "name": "owner",     "type": "address" },
      { "internalType": "uint256", "name": "timestamp", "type": "uint256" }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  // transferOwnership
  {
    "inputs": [
      { "internalType": "uint256", "name": "_id",       "type": "uint256" },
      { "internalType": "address", "name": "_newOwner", "type": "address" },
      { "internalType": "string",  "name": "_reason",   "type": "string"  }
    ],
    "name": "transferOwnership",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  // getCustodyHistory
  {
    "inputs": [{ "internalType": "uint256", "name": "_id", "type": "uint256" }],
    "name": "getCustodyHistory",
    "outputs": [
      { "internalType": "address[]", "name": "froms",      "type": "address[]" },
      { "internalType": "address[]", "name": "tos",        "type": "address[]" },
      { "internalType": "uint256[]", "name": "timestamps", "type": "uint256[]" },
      { "internalType": "string[]",  "name": "reasons",    "type": "string[]"  }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  // verifyEvidence
  {
    "inputs": [
      { "internalType": "uint256", "name": "_id",       "type": "uint256" },
      { "internalType": "string",  "name": "_fileHash", "type": "string"  }
    ],
    "name": "verifyEvidence",
    "outputs": [{ "internalType": "bool", "name": "isValid", "type": "bool" }],
    "stateMutability": "view",
    "type": "function"
  },
  // getTotalEvidence
  {
    "inputs": [],
    "name": "getTotalEvidence",
    "outputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }],
    "stateMutability": "view",
    "type": "function"
  },
  // getAllEvidenceIds
  {
    "inputs": [],
    "name": "getAllEvidenceIds",
    "outputs": [{ "internalType": "uint256[]", "name": "", "type": "uint256[]" }],
    "stateMutability": "view",
    "type": "function"
  },
  // Events
  {
    "anonymous": false,
    "inputs": [
      { "indexed": true,  "internalType": "uint256", "name": "evidenceId",  "type": "uint256" },
      { "indexed": true,  "internalType": "string",  "name": "caseId",      "type": "string"  },
      { "indexed": true,  "internalType": "address", "name": "uploadedBy",  "type": "address" },
      { "indexed": false, "internalType": "string",  "name": "ipfsHash",    "type": "string"  },
      { "indexed": false, "internalType": "string",  "name": "fileHash",    "type": "string"  },
      { "indexed": false, "internalType": "uint256", "name": "timestamp",   "type": "uint256" }
    ],
    "name": "EvidenceAdded",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      { "indexed": true,  "internalType": "uint256", "name": "evidenceId", "type": "uint256" },
      { "indexed": true,  "internalType": "address", "name": "from",       "type": "address" },
      { "indexed": true,  "internalType": "address", "name": "to",         "type": "address" },
      { "indexed": false, "internalType": "string",  "name": "reason",     "type": "string"  },
      { "indexed": false, "internalType": "uint256", "name": "timestamp",  "type": "uint256" }
    ],
    "name": "OwnershipTransferred",
    "type": "event"
  }
];
