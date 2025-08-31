// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title SimpleFootballAPI
 * @dev Simple contract for football match data - no complex features!
 * @notice Just filter matches by date and store basic info
 */
contract SimpleFootballAPI is Ownable {
    
    // Simple match structure
    struct Match {
        uint256 matchId;
        string homeTeam;
        string awayTeam;
        uint256 matchTime;
        string status;
        bool exists;
    }
    
    // Date filter structure
    struct DateFilter {
        uint256 date; // YYYYMMDD format
        uint256[] matchIds;
        bool hasMatches;
    }
    
    // State variables
    mapping(uint256 => Match) public matches;
    mapping(uint256 => DateFilter) public dateFilters;
    mapping(address => bool) public authorizedCallers;
    
    // Events
    event MatchAdded(uint256 indexed matchId, string homeTeam, string awayTeam, uint256 date);
    event DateFiltered(uint256 date, uint256 matchCount);
    
    // Modifiers
    modifier onlyAuthorized() {
        require(
            msg.sender == owner() || authorizedCallers[msg.sender],
            "Not authorized"
        );
        _;
    }
    
    /**
     * @dev Constructor
     */
    constructor() Ownable(msg.sender) {}
    
    /**
     * @dev Add authorized caller (only owner)
     * @param _caller Address to authorize
     */
    function addCaller(address _caller) external onlyOwner {
        authorizedCallers[_caller] = true;
    }
    
    /**
     * @dev Remove authorized caller (only owner)
     * @param _caller Address to remove
     */
    function removeCaller(address _caller) external onlyOwner {
        authorizedCallers[_caller] = false;
    }
    
    /**
     * @dev Add a simple match
     * @param matchId ID of the match
     * @param homeTeam Home team name
     * @param awayTeam Away team name
     * @param matchTime Match timestamp
     * @param status Match status
     * @param date Date in YYYYMMDD format
     */
    function addMatch(
        uint256 matchId,
        string memory homeTeam,
        string memory awayTeam,
        uint256 matchTime,
        string memory status,
        uint256 date
    ) external onlyAuthorized {
        require(!matches[matchId].exists, "Match already exists");
        require(bytes(homeTeam).length > 0, "Home team required");
        require(bytes(awayTeam).length > 0, "Away team required");
        
        // Create match
        matches[matchId] = Match({
            matchId: matchId,
            homeTeam: homeTeam,
            awayTeam: awayTeam,
            matchTime: matchTime,
            status: status,
            exists: true
        });
        
        // Add to date filter
        if (!dateFilters[date].hasMatches) {
            dateFilters[date].date = date;
            dateFilters[date].hasMatches = true;
        }
        dateFilters[date].matchIds.push(matchId);
        
        emit MatchAdded(matchId, homeTeam, awayTeam, date);
        emit DateFiltered(date, dateFilters[date].matchIds.length);
    }
    
    /**
     * @dev Get matches for a specific date
     * @param date Date in YYYYMMDD format
     * @return matchIds Array of match IDs for that date
     */
    function getMatchesByDate(uint256 date) external view returns (uint256[] memory matchIds) {
        return dateFilters[date].matchIds;
    }
    
    /**
     * @dev Get match info by ID
     * @param matchId ID of the match
     * @return matchData Match information
     */
    function getMatch(uint256 matchId) external view returns (Match memory matchData) {
        require(matches[matchId].exists, "Match not found");
        return matches[matchId];
    }
    
    /**
     * @dev Check if a date has matches
     * @param date Date in YYYYMMDD format
     * @return hasMatches Whether the date has matches
     */
    function hasMatches(uint256 date) external view returns (bool) {
        return dateFilters[date].hasMatches;
    }
    
    /**
     * @dev Get total matches for a date
     * @param date Date in YYYYMMDD format
     * @return count Number of matches
     */
    function getMatchCount(uint256 date) external view returns (uint256 count) {
        return dateFilters[date].matchIds.length;
    }
}
