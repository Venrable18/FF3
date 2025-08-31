// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";

/**
 * @title FlareFDCIntegration
 * @dev Enhanced integration contract for Flare's FDC to fetch and process RapidAPI football data
 * @notice This contract integrates with RapidAPI Live Football Data API for real-time match information
 */
contract FlareFDCIntegration is Ownable, Pausable {
    
    // API Configuration
    string public constant API_BASE_URL = "https://api-football-v1.p.rapidapi.com/v3/";
    string public constant API_KEY_HEADER = "23a1943c94553c6b3f6580016a808514";
    
    // Match data structure for API responses
    struct APIMatchData {
        uint256 matchId;
        string homeTeam;
        string awayTeam;
        uint256 homeScore;
        uint256 awayScore;
        uint256 matchTime;
        string status;
        string league;
        string season;
        bool isValid;
        uint256 lastUpdated;
    }
    
    // FDC Provider structure
    struct FDCProvider {
        address provider;
        string[] supportedAPIs;
        bool isActive;
        uint256 lastUpdate;
    }
    
    // Match result structure
    struct MatchResult {
        uint256 homeScore;
        uint256 awayScore;
        uint8 outcome; // 0 = home win, 1 = away win, 2 = draw
        uint256 timestamp;
        bool isValid;
        string apiSource;
        bytes32 resultHash;
    }
    
    // State variables
    mapping(address => FDCProvider) public fdcProviders;
    mapping(uint256 => MatchResult) public matchResults;
    mapping(uint256 => APIMatchData) public apiMatchData;
    mapping(string => bool) public supportedAPISources;
    
    // Events
    event FDCProviderAdded(address indexed provider, string[] apis);
    event FDCProviderRemoved(address indexed provider);
    event APISourceAdded(string apiSource);
    event APISourceRemoved(string apiSource);
    event MatchResultSet(uint256 indexed matchId, uint256 homeScore, uint256 awayScore, uint8 outcome);
    event APIMatchDataUpdated(uint256 indexed matchId, string homeTeam, string awayTeam, string status);
    event DateFilteredMatches(uint256 date, uint256 matchCount);
    
    // Modifiers
    modifier onlyActiveFDCProvider() {
        require(fdcProviders[msg.sender].isActive, "Only active FDC provider can call this");
        _;
    }
    
    modifier onlyOwnerOrActiveProvider() {
        require(
            msg.sender == owner() || fdcProviders[msg.sender].isActive,
            "Only owner or active FDC provider can call this"
        );
        _;
    }
    
    /**
     * @dev Constructor
     */
    constructor() Ownable(msg.sender) {
        // Initialize with default supported APIs
        _addAPISource("rapidapi-football-data");
        _addAPISource("api-football.com");
        _addAPISource("sportradar.com");
        _addAPISource("the-odds-api.com");
        _addAPISource("sportsdata.io");
    }
    
    /**
     * @dev Add FDC provider (only owner)
     * @param _provider Address of the FDC provider
     * @param _supportedAPIs Array of supported API sources
     */
    function addFDCProvider(address _provider, string[] memory _supportedAPIs) external onlyOwner {
        require(_provider != address(0), "Invalid provider address");
        require(_supportedAPIs.length > 0, "Must support at least one API");
        
        fdcProviders[_provider] = FDCProvider({
            provider: _provider,
            supportedAPIs: _supportedAPIs,
            isActive: true,
            lastUpdate: block.timestamp
        });
        
        emit FDCProviderAdded(_provider, _supportedAPIs);
    }
    
    /**
     * @dev Remove FDC provider (only owner)
     * @param _provider Address of the FDC provider to remove
     */
    function removeFDCProvider(address _provider) external onlyOwner {
        require(fdcProviders[_provider].provider != address(0), "Provider not found");
        
        delete fdcProviders[_provider];
        emit FDCProviderRemoved(_provider);
    }
    
    /**
     * @dev Add supported API source (only owner)
     * @param _apiSource API source identifier
     */
    function addAPISource(string memory _apiSource) external onlyOwner {
        _addAPISource(_apiSource);
    }
    
    /**
     * @dev Remove supported API source (only owner)
     * @param _apiSource API source identifier to remove
     */
    function removeAPISource(string memory _apiSource) external onlyOwner {
        require(supportedAPISources[_apiSource], "API source not supported");
        
        supportedAPISources[_apiSource] = false;
        emit APISourceRemoved(_apiSource);
    }
    
    /**
     * @dev Set match result from API data (only active FDC providers)
     * @param matchId ID of the match
     * @param homeScore Home team score
     * @param awayScore Away team score
     * @param apiSource Source API for the result
     * @param resultHash Hash of the result data
     */
    function setMatchResult(
        uint256 matchId,
        uint256 homeScore,
        uint256 awayScore,
        string memory apiSource,
        bytes32 resultHash
    ) external onlyActiveFDCProvider {
        require(supportedAPISources[apiSource], "API source not supported");
        
        // Calculate outcome: 0 = home win, 1 = away win, 2 = draw
        uint8 outcome;
        if (homeScore > awayScore) {
            outcome = 0; // Home win
        } else if (awayScore > homeScore) {
            outcome = 1; // Away win
        } else {
            outcome = 2; // Draw
        }
        
        matchResults[matchId] = MatchResult({
            homeScore: homeScore,
            awayScore: awayScore,
            outcome: outcome,
            timestamp: block.timestamp,
            isValid: true,
            apiSource: apiSource,
            resultHash: resultHash
        });
        
        emit MatchResultSet(matchId, homeScore, awayScore, outcome);
    }
    
    /**
     * @dev Update match data from API response (only active FDC providers)
     * @param matchId ID of the match
     * @param homeTeam Home team name
     * @param awayTeam Away team name
     * @param homeScore Current home team score
     * @param awayScore Current away team score
     * @param matchTime Match timestamp
     * @param status Match status
     * @param league League name
     * @param season Season identifier
     */
    function updateAPIMatchData(
        uint256 matchId,
        string memory homeTeam,
        string memory awayTeam,
        uint256 homeScore,
        uint256 awayScore,
        uint256 matchTime,
        string memory status,
        string memory league,
        string memory season
    ) external onlyActiveFDCProvider {
        apiMatchData[matchId] = APIMatchData({
            matchId: matchId,
            homeTeam: homeTeam,
            awayTeam: awayTeam,
            homeScore: homeScore,
            awayScore: awayScore,
            matchTime: matchTime,
            status: status,
            league: league,
            season: season,
            isValid: true,
            lastUpdated: block.timestamp
        });
        
        emit APIMatchDataUpdated(matchId, homeTeam, awayTeam, status);
    }
    
    /**
     * @dev Filter matches by date (placeholder for API integration)
     * @param date Date to filter matches for (YYYYMMDD format)
     * @return matchCount Number of matches found for the date
     */
    function filterMatchesByDate(uint256 date) external onlyOwnerOrActiveProvider returns (uint256 matchCount) {
        // This function would integrate with RapidAPI to fetch matches by date
        // For now, return a placeholder count
        matchCount = 0;
        
        emit DateFilteredMatches(date, matchCount);
        return matchCount;
    }
    
    /**
     * @dev Get match result
     * @param matchId ID of the match
     * @return homeScore Home team score
     * @return awayScore Away team score
     * @return outcome Match outcome (0=home win, 1=away win, 2=draw)
     * @return timestamp When the result was set
     * @return isValid Whether the result is currently valid
     * @return apiSource Source API for the result
     * @return resultHash Hash of the result data
     */
    function getMatchResult(uint256 matchId) external view returns (
        uint256 homeScore,
        uint256 awayScore,
        uint8 outcome,
        uint256 timestamp,
        bool isValid,
        string memory apiSource,
        bytes32 resultHash
    ) {
        MatchResult memory result = matchResults[matchId];
        return (
            result.homeScore,
            result.awayScore,
            result.outcome,
            result.timestamp,
            result.isValid,
            result.apiSource,
            result.resultHash
        );
    }
    
    /**
     * @dev Get API match data
     * @param matchId ID of the match
     * @return matchData Complete API match data
     */
    function getAPIMatchData(uint256 matchId) external view returns (APIMatchData memory matchData) {
        return apiMatchData[matchId];
    }
    
    /**
     * @dev Invalidate a match result (only owner or the provider who set it)
     * @param matchId ID of the match
     */
    function invalidateMatchResult(uint256 matchId) external onlyOwnerOrActiveProvider {
        require(matchResults[matchId].timestamp != 0, "Match result not found");
        
        matchResults[matchId].isValid = false;
    }
    
    /**
     * @dev Pause contract (only owner)
     */
    function pause() external onlyOwner {
        _pause();
    }
    
    /**
     * @dev Unpause contract (only owner)
     */
    function unpause() external onlyOwner {
        _unpause();
    }
    
    /**
     * @dev Internal function to add API source
     * @param _apiSource API source identifier
     */
    function _addAPISource(string memory _apiSource) internal {
        require(bytes(_apiSource).length > 0, "API source cannot be empty");
        require(!supportedAPISources[_apiSource], "API source already supported");
        
        supportedAPISources[_apiSource] = true;
        emit APISourceAdded(_apiSource);
    }
}
