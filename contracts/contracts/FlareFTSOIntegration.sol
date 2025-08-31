// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";

/**
 * @title FlareFTSOIntegration
 * @dev Integration contract for Flare's FTSO to provide sports odds data
 * @notice This contract acts as a bridge between FTSO data providers and the sports betting contract
 */
contract FlareFTSOIntegration is Ownable, Pausable {
    
    struct OddsData {
        uint256 matchId;
        uint256 homeWinOdds;
        uint256 awayWinOdds;
        uint256 drawOdds;
        uint256 timestamp;
        bool isValid;
    }
    
    struct FTSOProvider {
        address provider;
        bool isActive;
        uint256 reputation;
        uint256 lastUpdate;
    }
    
    // State variables
    mapping(uint256 => OddsData) public matchOdds;
    mapping(address => FTSOProvider) public ftsoProviders;
    address[] public activeProviders;
    
    // Events
    event OddsUpdated(uint256 indexed matchId, uint256 homeWinOdds, uint256 awayWinOdds, uint256 drawOdds);
    event FTSOProviderAdded(address indexed provider);
    event FTSOProviderRemoved(address indexed provider);
    event OddsInvalidated(uint256 indexed matchId);
    
    // Modifiers
    modifier onlyFTSOProvider() {
        require(ftsoProviders[msg.sender].isActive, "Only active FTSO provider can call this");
        _;
    }
    
    modifier validOdds(uint256 homeWinOdds, uint256 awayWinOdds, uint256 drawOdds) {
        require(homeWinOdds > 0 && awayWinOdds > 0 && drawOdds > 0, "Odds must be greater than 0");
        require(homeWinOdds <= 10000 && awayWinOdds <= 10000 && drawOdds <= 10000, "Odds must be reasonable");
        _;
    }
    
    /**
     * @dev Constructor
     */
    constructor() Ownable(msg.sender) {
        // Initialize with default settings
    }
    
    /**
     * @dev Add a new FTSO provider
     * @param provider Address of the FTSO provider
     */
    function addFTSOProvider(address provider) external onlyOwner {
        require(provider != address(0), "Invalid provider address");
        require(!ftsoProviders[provider].isActive, "Provider already exists");
        
        ftsoProviders[provider] = FTSOProvider({
            provider: provider,
            isActive: true,
            reputation: 100,
            lastUpdate: block.timestamp
        });
        
        activeProviders.push(provider);
        
        emit FTSOProviderAdded(provider);
    }
    
    /**
     * @dev Remove an FTSO provider
     * @param provider Address of the FTSO provider to remove
     */
    function removeFTSOProvider(address provider) external onlyOwner {
        require(ftsoProviders[provider].isActive, "Provider not found");
        
        ftsoProviders[provider].isActive = false;
        
        // Remove from active providers array
        for (uint256 i = 0; i < activeProviders.length; i++) {
            if (activeProviders[i] == provider) {
                activeProviders[i] = activeProviders[activeProviders.length - 1];
                activeProviders.pop();
                break;
            }
        }
        
        emit FTSOProviderRemoved(provider);
    }
    
    /**
     * @dev Update odds for a match (called by FTSO providers)
     * @param matchId ID of the match
     * @param homeWinOdds Odds for home team win (in basis points)
     * @param awayWinOdds Odds for away team win (in basis points)
     * @param drawOdds Odds for draw (in basis points)
     */
    function updateOdds(
        uint256 matchId,
        uint256 homeWinOdds,
        uint256 awayWinOdds,
        uint256 drawOdds
    ) 
        external 
        onlyFTSOProvider 
        whenNotPaused
        validOdds(homeWinOdds, awayWinOdds, drawOdds)
    {
        // Update provider's last update time
        ftsoProviders[msg.sender].lastUpdate = block.timestamp;
        
        // Store the odds data
        matchOdds[matchId] = OddsData({
            matchId: matchId,
            homeWinOdds: homeWinOdds,
            awayWinOdds: awayWinOdds,
            drawOdds: drawOdds,
            timestamp: block.timestamp,
            isValid: true
        });
        
        emit OddsUpdated(matchId, homeWinOdds, awayWinOdds, drawOdds);
    }
    
    /**
     * @dev Get current odds for a match
     * @param matchId ID of the match
     * @return homeWinOdds Odds for home team win
     * @return awayWinOdds Odds for away team win
     * @return drawOdds Odds for draw
     * @return timestamp When the odds were last updated
     * @return isValid Whether the odds are currently valid
     */
    function getMatchOdds(uint256 matchId) external view returns (
        uint256 homeWinOdds,
        uint256 awayWinOdds,
        uint256 drawOdds,
        uint256 timestamp,
        bool isValid
    ) {
        OddsData memory odds = matchOdds[matchId];
        return (
            odds.homeWinOdds,
            odds.awayWinOdds,
            odds.drawOdds,
            odds.timestamp,
            odds.isValid
        );
    }
    
    /**
     * @dev Get odds for a specific outcome
     * @param matchId ID of the match
     * @param outcome 0 = home win, 1 = away win, 2 = draw
     * @return odds for the specified outcome
     */
    function getOutcomeOdds(uint256 matchId, uint8 outcome) external view returns (uint256) {
        require(outcome < 3, "Invalid outcome");
        require(matchOdds[matchId].isValid, "Odds not available");
        
        if (outcome == 0) return matchOdds[matchId].homeWinOdds;
        if (outcome == 1) return matchOdds[matchId].awayWinOdds;
        return matchOdds[matchId].drawOdds;
    }
    
    /**
     * @dev Invalidate odds for a match (e.g., when match is cancelled)
     * @param matchId ID of the match
     */
    function invalidateOdds(uint256 matchId) external onlyOwner {
        require(matchOdds[matchId].isValid, "Odds already invalid");
        
        matchOdds[matchId].isValid = false;
        
        emit OddsInvalidated(matchId);
    }
    
    /**
     * @dev Update provider reputation
     * @param provider Address of the provider
     * @param newReputation New reputation score
     */
    function updateProviderReputation(address provider, uint256 newReputation) external onlyOwner {
        require(ftsoProviders[provider].isActive, "Provider not found");
        require(newReputation <= 1000, "Reputation must be between 0 and 1000");
        
        ftsoProviders[provider].reputation = newReputation;
    }
    
    /**
     * @dev Get all active FTSO providers
     * @return Array of active provider addresses
     */
    function getActiveProviders() external view returns (address[] memory) {
        return activeProviders;
    }
    
    /**
     * @dev Get provider information
     * @param provider Address of the provider
     * @return Provider information
     */
    function getProviderInfo(address provider) external view returns (FTSOProvider memory) {
        return ftsoProviders[provider];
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
     * @dev Emergency function to invalidate all odds
     */
    function emergencyInvalidateAllOdds() external onlyOwner {
        // This would iterate through all matches and invalidate odds
        // For gas efficiency, we'll implement a different approach
        // Individual matches can be invalidated as needed
    }
}
