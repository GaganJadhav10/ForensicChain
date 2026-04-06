// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title EvidenceChain
 * @dev Blockchain-Based Evidence Management System for Forensic Teams
 * @notice Stores immutable evidence records with chain of custody tracking
 */
contract EvidenceChain {

    // ─── Structs ────────────────────────────────────────────────────────────

    struct Evidence {
        uint256 id;           // Auto-incremented unique ID
        string  caseId;       // Case identifier (e.g., "CASE-2024-001")
        string  ipfsHash;     // IPFS CID of the uploaded file
        string  fileHash;     // SHA-256 hash of the file (integrity check)
        address owner;        // Current owner (wallet address)
        uint256 timestamp;    // Block timestamp of upload
        bool    exists;       // Guard flag to check existence
    }

    struct CustodyRecord {
        address from;
        address to;
        uint256 timestamp;
        string  reason;
    }

    // ─── State Variables ─────────────────────────────────────────────────────

    uint256 private evidenceCount;                          // Total evidence counter
    mapping(uint256 => Evidence) private evidenceStore;    // id → Evidence
    mapping(uint256 => CustodyRecord[]) private custodyLog; // id → transfer history
    mapping(string => bool) private hashRegistry;          // fileHash → exists (dedup)

    address public contractOwner;

    // ─── Events ──────────────────────────────────────────────────────────────

    event EvidenceAdded(
        uint256 indexed evidenceId,
        string  indexed caseId,
        address indexed uploadedBy,
        string  ipfsHash,
        string  fileHash,
        uint256 timestamp
    );

    event OwnershipTransferred(
        uint256 indexed evidenceId,
        address indexed from,
        address indexed to,
        string  reason,
        uint256 timestamp
    );

    // ─── Modifiers ────────────────────────────────────────────────────────────

    modifier onlyOwner(uint256 _id) {
        require(evidenceStore[_id].exists, "Evidence does not exist");
        require(evidenceStore[_id].owner == msg.sender, "Not the evidence owner");
        _;
    }

    modifier evidenceExists(uint256 _id) {
        require(evidenceStore[_id].exists, "Evidence does not exist");
        _;
    }

    // ─── Constructor ──────────────────────────────────────────────────────────

    constructor() {
        contractOwner = msg.sender;
        evidenceCount = 0;
    }

    // ─── Core Functions ───────────────────────────────────────────────────────

    /**
     * @dev Add new evidence to the blockchain
     * @param _caseId   The case identifier string
     * @param _ipfsHash The IPFS CID where the file is stored
     * @param _fileHash SHA-256 hash of the original file
     * @return newId    The ID assigned to this evidence record
     */
    function addEvidence(
        string memory _caseId,
        string memory _ipfsHash,
        string memory _fileHash
    ) external returns (uint256 newId) {
        require(bytes(_caseId).length > 0,   "Case ID cannot be empty");
        require(bytes(_ipfsHash).length > 0,  "IPFS hash cannot be empty");
        require(bytes(_fileHash).length > 0,  "File hash cannot be empty");
        require(!hashRegistry[_fileHash],     "Duplicate evidence: file already registered");

        evidenceCount++;
        newId = evidenceCount;

        evidenceStore[newId] = Evidence({
            id:        newId,
            caseId:    _caseId,
            ipfsHash:  _ipfsHash,
            fileHash:  _fileHash,
            owner:     msg.sender,
            timestamp: block.timestamp,
            exists:    true
        });

        hashRegistry[_fileHash] = true;

        // Record initial custody
        custodyLog[newId].push(CustodyRecord({
            from:      address(0),
            to:        msg.sender,
            timestamp: block.timestamp,
            reason:    "Initial upload"
        }));

        emit EvidenceAdded(newId, _caseId, msg.sender, _ipfsHash, _fileHash, block.timestamp);
    }

    /**
     * @dev Retrieve evidence details by ID
     * @param _id Evidence ID
     */
    function getEvidence(uint256 _id)
        external
        view
        evidenceExists(_id)
        returns (
            uint256 id,
            string memory caseId,
            string memory ipfsHash,
            string memory fileHash,
            address owner,
            uint256 timestamp
        )
    {
        Evidence memory e = evidenceStore[_id];
        return (e.id, e.caseId, e.ipfsHash, e.fileHash, e.owner, e.timestamp);
    }

    /**
     * @dev Transfer evidence ownership to another address (chain of custody)
     * @param _id     Evidence ID
     * @param _newOwner Address of the new owner
     * @param _reason   Reason for transfer
     */
    function transferOwnership(
        uint256 _id,
        address _newOwner,
        string memory _reason
    ) external onlyOwner(_id) {
        require(_newOwner != address(0), "Invalid new owner address");
        require(_newOwner != msg.sender, "Cannot transfer to yourself");

        address previousOwner = evidenceStore[_id].owner;
        evidenceStore[_id].owner = _newOwner;

        custodyLog[_id].push(CustodyRecord({
            from:      previousOwner,
            to:        _newOwner,
            timestamp: block.timestamp,
            reason:    _reason
        }));

        emit OwnershipTransferred(_id, previousOwner, _newOwner, _reason, block.timestamp);
    }

    /**
     * @dev Get the full chain of custody history for an evidence item
     * @param _id Evidence ID
     */
    function getCustodyHistory(uint256 _id)
        external
        view
        evidenceExists(_id)
        returns (
            address[] memory froms,
            address[] memory tos,
            uint256[] memory timestamps,
            string[] memory reasons
        )
    {
        CustodyRecord[] memory records = custodyLog[_id];
        uint256 len = records.length;

        froms      = new address[](len);
        tos        = new address[](len);
        timestamps = new uint256[](len);
        reasons    = new string[](len);

        for (uint256 i = 0; i < len; i++) {
            froms[i]      = records[i].from;
            tos[i]        = records[i].to;
            timestamps[i] = records[i].timestamp;
            reasons[i]    = records[i].reason;
        }
    }

    /**
     * @dev Verify a file hash against stored blockchain record
     * @param _id       Evidence ID
     * @param _fileHash Hash to verify
     * @return isValid  True if hashes match
     */
    function verifyEvidence(uint256 _id, string memory _fileHash)
        external
        view
        evidenceExists(_id)
        returns (bool isValid)
    {
        return keccak256(bytes(evidenceStore[_id].fileHash)) == keccak256(bytes(_fileHash));
    }

    /**
     * @dev Get total evidence count
     */
    function getTotalEvidence() external view returns (uint256) {
        return evidenceCount;
    }

    /**
     * @dev Get all evidence IDs (for listing dashboard)
     * @notice Returns all IDs from 1 to evidenceCount
     */
    function getAllEvidenceIds() external view returns (uint256[] memory) {
        uint256[] memory ids = new uint256[](evidenceCount);
        for (uint256 i = 0; i < evidenceCount; i++) {
            ids[i] = i + 1;
        }
        return ids;
    }
}
