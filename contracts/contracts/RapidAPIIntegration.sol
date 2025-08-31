// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";

/**
 * @title RapidAPIIntegration
 * @dev Contract for integrating with RapidAPI Live Football Data API
 * @notice Handles date-based match filtering and API data processing
 */
contract RapidAPIIntegration is Ownable, Pausable {
    
    // API Configuration
    string public constant API_BASE_URL = "https://api-football-v1.p.rapidapi.com/v3/";
    string public constant API_KEY_HEADER = "X-RapidAPI-Key";
    
    // API Response Data Structure
    struct APIMatchResponse {
        uint256 matchId;
        string homeTeam;
        string awayTeam;
        uint256 homeScore;
        uint256 awayScore;
        uint256 matchTime;
        string status;
        string league;
        string season;
        string country;
        string venue;
        bool isValid;
        uint256 lastUpdated;
    }
    
    // Date Filter Structure
    struct DateFilter {
        uint256 date; // YYYYMMDD format
        uint256 matchCount;
        uint256[] matchIds;
        bool isProcessed;
        uint256 lastSync;
    }
    
    // State Variables
    mapping(uint256 => APIMatchResponse) public apiMatches;
    mapping(uint256 => DateFilter) public dateFilters;
    mapping(string => bool) public supportedLeagues;
    mapping(address => bool) public authorizedCallers;
    
    // Configuration
    uint256 public minSyncInterval; // Minimum time between API syncs
    uint256 public lastGlobalSync;
    bool public autoSyncEnabled;
    
    // Events
    event APIMatchDataReceived(uint256 indexed matchId, string homeTeam, string awayTeam, string status);
    event DateFilterProcessed(uint256 date, uint256 matchCount);
    event LeagueAdded(string league);
    event LeagueRemoved(string league);
    event AuthorizedCallerAdded(address indexed caller);
    event AuthorizedCallerRemoved(address indexed caller);
    event APISyncTriggered(uint256 timestamp, uint256 date, uint256 matchCount);
    
    // Modifiers
    modifier onlyAuthorized() {
        require(
            msg.sender == owner() || authorizedCallers[msg.sender],
            "Only authorized callers can perform this action"
        );
        _;
    }
    
    modifier onlyWhenNotPaused() {
        require(!paused(), "Contract is paused");
        _;
    }
    
    /**
     * @dev Constructor
     */
    constructor() Ownable(msg.sender) {
        minSyncInterval = 300; // 5 minutes
        autoSyncEnabled = false;
        
        // Initialize with popular leagues
        _addLeague("Premier League");
        _addLeague("La Liga");
        _addLeague("Bundesliga");
        _addLeague("Serie A");
        _addLeague("Ligue 1");
        _addLeague("Champions League");
        _addLeague("Europa League");
    }
    
    /**
     * @dev Add authorized caller (only owner)
     * @param _caller Address to authorize
     */
    function addAuthorizedCaller(address _caller) external onlyOwner {
        require(_caller != address(0), "Invalid caller address");
        require(!authorizedCallers[_caller], "Caller already authorized");
        
        authorizedCallers[_caller] = true;
        emit AuthorizedCallerAdded(_caller);
    }
    
    /**
     * @dev Remove authorized caller (only owner)
     * @param _caller Address to remove authorization from
     */
    function removeAuthorizedCaller(address _caller) external onlyOwner {
        require(authorizedCallers[_caller], "Caller not authorized");
        
        authorizedCallers[_caller] = false;
        emit AuthorizedCallerRemoved(_caller);
    }
    
    /**
     * @dev Add supported league (only owner)
     * @param _league League name to add
     */
    function addLeague(string memory _league) external onlyOwner {
        _addLeague(_league);
    }
    
    /**
     * @dev Remove supported league (only owner)
     * @param _league League name to remove
     */
    function removeLeague(string memory _league) external onlyOwner {
        require(supportedLeagues[_league], "League not supported");
        
        supportedLeagues[_league] = false;
        emit LeagueRemoved(_league);
    }
    
    /**
     * @dev Set minimum sync interval (only owner)
     * @param _interval New minimum interval in seconds
     */
    function setMinSyncInterval(uint256 _interval) external onlyOwner {
        require(_interval >= 60, "Interval must be at least 1 minute");
        minSyncInterval = _interval;
    }
    
    /**
     * @dev Enable or disable auto sync (only owner)
     * @param _enabled Whether to enable auto sync
     */
    function setAutoSync(bool _enabled) external onlyOwner {
        autoSyncEnabled = _enabled;
    }
    
    /**
     * @dev Process API response data for a specific date
     * @param date Date in YYYYMMDD format
     * @param matchData Array of match data from API
     */
    function processDateFilteredMatches(
        uint256 date,
        APIMatchResponse[] memory matchData
    ) external onlyAuthorized onlyWhenNotPaused {
        require(block.timestamp >= lastGlobalSync + minSyncInterval, "Sync too frequent");
        require(matchData.length > 0, "No match data provided");
        
        // Update global sync timestamp
        lastGlobalSync = block.timestamp;
        
        // Create or update date filter
        DateFilter storage dateFilter = dateFilters[date];
        dateFilter.date = date;
        dateFilter.matchCount = matchData.length;
        dateFilter.isProcessed = true;
        dateFilter.lastSync = block.timestamp;
        
        // Clear previous match IDs
        delete dateFilter.matchIds;
        
        // Process each match
        for (uint256 i = 0; i < matchData.length; i++) {
            APIMatchResponse memory matchInfo = matchData[i];
            
            // Validate match data
            require(bytes(matchInfo.homeTeam).length > 0, "Invalid home team");
            require(bytes(matchInfo.awayTeam).length > 0, "Invalid away team");
            require(supportedLeagues[matchInfo.league], "League not supported");
            
            // Store match data
            apiMatches[matchInfo.matchId] = matchInfo;
            
            // Add to date filter
            dateFilter.matchIds.push(matchInfo.matchId);
            
            emit APIMatchDataReceived(
                matchInfo.matchId,
                matchInfo.homeTeam,
                matchInfo.awayTeam,
                matchInfo.status
            );
        }
        
        emit DateFilterProcessed(date, matchData.length);
        emit APISyncTriggered(block.timestamp, date, matchData.length);
    }
    
    /**
     * @dev Update individual match data
     * @param matchId ID of the match
     * @param homeScore Current home team score
     * @param awayScore Current away team score
     * @param status Current match status
     */
    function updateMatchData(
        uint256 matchId,
        uint256 homeScore,
        uint256 awayScore,
        string memory status
    ) external onlyAuthorized onlyWhenNotPaused {
        require(apiMatches[matchId].isValid, "Match not found");
        
        APIMatchResponse storage matchData = apiMatches[matchId];
        matchData.homeScore = homeScore;
        matchData.awayScore = awayScore;
        matchData.status = status;
        matchData.lastUpdated = block.timestamp;
        
        emit APIMatchDataReceived(matchId, matchData.homeTeam, matchData.awayTeam, status);
    }
    
    /**
     * @dev Get matches for a specific date
     * @param date Date in YYYYMMDD format
     * @return matchCount Number of matches
     * @return matchIds Array of match IDs
     */
    function getMatchesByDate(uint256 date) external view returns (
        uint256 matchCount,
        uint256[] memory matchIds
    ) {
        DateFilter storage dateFilter = dateFilters[date];
        return (dateFilter.matchCount, dateFilter.matchIds);
    }
    
    /**
     * @dev Get match data by ID
     * @param matchId ID of the match
     * @return matchData Complete match data
     */
    function getMatchData(uint256 matchId) external view returns (APIMatchResponse memory matchData) {
        return apiMatches[matchId];
    }
    
    /**
     * @dev Check if a date has been processed
     * @param date Date in YYYYMMDD format
     * @return isProcessed Whether the date has been processed
     */
    function isDateProcessed(uint256 date) external view returns (bool isProcessed) {
        return dateFilters[date].isProcessed;
    }
    
    /**
     * @dev Get date filter information
     * @param date Date in YYYYMMDD format
     * @return filterInfo Complete date filter information
     */
    function getDateFilter(uint256 date) external view returns (DateFilter memory filterInfo) {
        return dateFilters[date];
    }
    
    /**
     * @dev Get all supported leagues
     * @return leagues Array of supported league names
     */
    function getSupportedLeagues() external view returns (string[] memory) {
        // This would return all supported leagues
        // For gas efficiency, we'll return a placeholder
        string[] memory leagues = new string[](7);
        leagues[0] = "Premier League";
        leagues[1] = "La Liga";
        leagues[2] = "Bundesliga";
        leagues[3] = "Serie A";
        leagues[4] = "Ligue 1";
        leagues[5] = "Champions League";
        leagues[6] = "Europa League";
        return leagues;
    }
    
    /**
     * @dev Check if a league is supported
     * @param league League name to check
     * @return isSupported Whether the league is supported
     */
    function isLeagueSupported(string memory league) external view returns (bool isSupported) {
        return supportedLeagues[league];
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
     * @dev Internal function to add league
     * @param _league League name to add
     */
    function _addLeague(string memory _league) internal {
        require(bytes(_league).length > 0, "League name cannot be empty");
        require(!supportedLeagues[_league], "League already supported");
        
        supportedLeagues[_league] = true;
        emit LeagueAdded(_league);
    }
}
