// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";

/**
 * @title FlareSportsBetting
 * @dev Enhanced sports betting contract that integrates with RapidAPI for real-time match data
 * @notice Users can bet on sports outcomes with data sourced from external APIs
 */
contract FlareSportsBetting is ReentrancyGuard, Pausable, Ownable {
    using SafeERC20 for IERC20;

    // Flare token addresses
    IERC20 public immutable flareToken;
    
    // Betting structure
    struct Bet {
        address user;
        uint256 matchId;
        uint256 amount;
        uint256 odds;
        BetOutcome prediction;
        bool isSettled;
        bool isWon;
        uint256 timestamp;
    }
    
    struct Match {
        uint256 matchId;
        string teamA;
        string teamB;
        uint256 startTime;
        bool isActive;
        bool isFinished;
        BetOutcome result;
        uint256 totalBets;
        uint256 totalAmount;
        string league;
        string season;
        string matchStatus;
        uint256 lastUpdated;
    }
    
    enum BetOutcome { WIN, LOSE, DRAW }
    
    // State variables
    mapping(uint256 => Match) public matches;
    mapping(address => Bet[]) public userBets;
    mapping(uint256 => mapping(address => Bet)) public matchUserBets;
    
    // FTSO and FDC integration
    address public ftsoProvider;
    address public fdcProvider;
    
    // Contract configuration
    uint256 public minBetAmount;
    uint256 public maxBetAmount;
    uint256 public houseFeePercentage; // 2.5% = 250
    uint256 public nextMatchId;
    
    // API Integration
    bool public apiIntegrationEnabled;
    uint256 public lastAPISync;
    uint256 public apiSyncInterval; // Minimum time between API syncs
    
    // Events
    event MatchCreated(uint256 indexed matchId, string teamA, string teamB, uint256 startTime, string league);
    event MatchUpdatedFromAPI(uint256 indexed matchId, string teamA, string teamB, string status);
    event BetPlaced(address indexed user, uint256 indexed matchId, uint256 amount, BetOutcome prediction, uint256 odds);
    event BetSettled(address indexed user, uint256 indexed matchId, bool isWon, uint256 payout);
    event MatchResultSet(uint256 indexed matchId, BetOutcome result);
    event OddsUpdated(uint256 indexed matchId, uint256 newOdds);
    event FundsWithdrawn(address indexed user, uint256 amount);
    event APISyncTriggered(uint256 timestamp, uint256 matchCount);
    
    // Modifiers
    modifier onlyFTSOProvider() {
        require(msg.sender == ftsoProvider, "Only FTSO provider can call this");
        _;
    }
    
    modifier onlyFDCProvider() {
        require(msg.sender == fdcProvider, "Only FDC provider can call this");
        _;
    }
    
    modifier matchExists(uint256 matchId) {
        require(matches[matchId].matchId != 0, "Match does not exist");
        _;
    }
    
    modifier matchActive(uint256 matchId) {
        require(matches[matchId].isActive, "Match is not active");
        _;
    }
    
    modifier matchNotFinished(uint256 matchId) {
        require(!matches[matchId].isFinished, "Match is already finished");
        _;
    }
    
    modifier onlyWhenAPIEnabled() {
        require(apiIntegrationEnabled, "API integration is not enabled");
        _;
    }
    
    /**
     * @dev Constructor initializes the contract with Flare token and initial settings
     * @param _flareToken Address of the FLR token
     */
    constructor(address _flareToken) Ownable(msg.sender) {
        require(_flareToken != address(0), "Invalid FLR token address");
        
        flareToken = IERC20(_flareToken);
        minBetAmount = 1 ether; // 1 FLR
        maxBetAmount = 1000 ether; // 1000 FLR
        houseFeePercentage = 250; // 2.5%
        nextMatchId = 1;
        apiIntegrationEnabled = false;
        apiSyncInterval = 300; // 5 minutes
    }
    
    /**
     * @dev Set FTSO provider address (only owner)
     * @param _ftsoProvider Address of the FTSO provider
     */
    function setFTSOProvider(address _ftsoProvider) external onlyOwner {
        require(_ftsoProvider != address(0), "Invalid FTSO provider address");
        ftsoProvider = _ftsoProvider;
    }
    
    /**
     * @dev Set FDC provider address (only owner)
     * @param _fdcProvider Address of the FDC provider
     */
    function setFDCProvider(address _fdcProvider) external onlyOwner {
        require(_fdcProvider != address(0), "Invalid FDC provider address");
        fdcProvider = _fdcProvider;
    }
    
    /**
     * @dev Enable or disable API integration (only owner)
     * @param _enabled Whether to enable API integration
     */
    function setAPIIntegration(bool _enabled) external onlyOwner {
        apiIntegrationEnabled = _enabled;
    }
    
    /**
     * @dev Set API sync interval (only owner)
     * @param _interval New sync interval in seconds
     */
    function setAPISyncInterval(uint256 _interval) external onlyOwner {
        require(_interval >= 60, "Sync interval must be at least 1 minute");
        apiSyncInterval = _interval;
    }
    
    /**
     * @dev Create a new match (only owner)
     * @param teamA Name of team A
     * @param teamB Name of team B
     * @param startTime Start time of the match
     * @param league League name
     * @param season Season identifier
     */
    function createMatch(
        string memory teamA,
        string memory teamB,
        uint256 startTime,
        string memory league,
        string memory season
    ) external onlyOwner {
        require(bytes(teamA).length > 0, "Team A name cannot be empty");
        require(bytes(teamB).length > 0, "Team B name cannot be empty");
        require(startTime > block.timestamp, "Start time must be in the future");
        require(bytes(league).length > 0, "League name cannot be empty");
        
        uint256 matchId = nextMatchId++;
        
        matches[matchId] = Match({
            matchId: matchId,
            teamA: teamA,
            teamB: teamB,
            startTime: startTime,
            isActive: true,
            isFinished: false,
            result: BetOutcome.DRAW,
            totalBets: 0,
            totalAmount: 0,
            league: league,
            season: season,
            matchStatus: "Scheduled",
            lastUpdated: block.timestamp
        });
        
        emit MatchCreated(matchId, teamA, teamB, startTime, league);
    }
    
    /**
     * @dev Create match from API data (only FDC provider)
     * @param matchId External match ID from API
     * @param teamA Name of team A
     * @param teamB Name of team B
     * @param startTime Start time of the match
     * @param league League name
     * @param season Season identifier
     * @param status Match status
     */
    function createMatchFromAPI(
        uint256 matchId,
        string memory teamA,
        string memory teamB,
        uint256 startTime,
        string memory league,
        string memory season,
        string memory status
    ) external onlyFDCProvider onlyWhenAPIEnabled {
        require(bytes(teamA).length > 0, "Team A name cannot be empty");
        require(bytes(teamB).length > 0, "Team B name cannot be empty");
        require(bytes(league).length > 0, "League name cannot be empty");
        
        // Use external match ID if provided, otherwise generate new one
        uint256 internalMatchId = matchId > 0 ? matchId : nextMatchId++;
        if (matchId == 0) {
            nextMatchId++;
        }
        
        matches[internalMatchId] = Match({
            matchId: internalMatchId,
            teamA: teamA,
            teamB: teamB,
            startTime: startTime,
            isActive: true,
            isFinished: false,
            result: BetOutcome.DRAW,
            totalBets: 0,
            totalAmount: 0,
            league: league,
            season: season,
            matchStatus: status,
            lastUpdated: block.timestamp
        });
        
        emit MatchCreated(internalMatchId, teamA, teamB, startTime, league);
        emit MatchUpdatedFromAPI(internalMatchId, teamA, teamB, status);
    }
    
    /**
     * @dev Update match from API data (only FDC provider)
     * @param matchId ID of the match to update
     * @param teamA Updated team A name
     * @param teamB Updated team B name
     * @param status Updated match status
     */
    function updateMatchFromAPI(
        uint256 matchId,
        string memory teamA,
        string memory teamB,
        string memory status
    ) external onlyFDCProvider onlyWhenAPIEnabled matchExists(matchId) {
        require(bytes(teamA).length > 0, "Team A name cannot be empty");
        require(bytes(teamB).length > 0, "Team B name cannot be empty");
        require(bytes(status).length > 0, "Status cannot be empty");
        
        Match storage matchData = matches[matchId];
        matchData.teamA = teamA;
        matchData.teamB = teamB;
        matchData.matchStatus = status;
        matchData.lastUpdated = block.timestamp;
        
        emit MatchUpdatedFromAPI(matchId, teamA, teamB, status);
    }
    
    /**
     * @dev Update match odds via FTSO integration
     * @param matchId ID of the match
     * @param newOdds New odds for the match
     */
    function updateOdds(uint256 matchId, uint256 newOdds) 
        external 
        onlyFTSOProvider 
        matchExists(matchId)
        matchNotFinished(matchId)
    {
        require(newOdds > 0, "Odds must be greater than 0");
        
        // Update odds for the match
        // This would typically involve more complex logic based on FTSO data
        emit OddsUpdated(matchId, newOdds);
    }
    
    /**
     * @dev Place a bet on a match
     * @param matchId ID of the match to bet on
     * @param prediction User's prediction (WIN, LOSE, or DRAW)
     * @param amount Amount of FLR to bet
     */
    function placeBet(
        uint256 matchId,
        BetOutcome prediction,
        uint256 amount
    ) 
        external 
        nonReentrant 
        whenNotPaused
        matchExists(matchId)
        matchActive(matchId)
        matchNotFinished(matchId)
    {
        require(amount >= minBetAmount, "Bet amount below minimum");
        require(amount <= maxBetAmount, "Bet amount above maximum");
        require(flareToken.balanceOf(msg.sender) >= amount, "Insufficient FLR balance");
        require(flareToken.allowance(msg.sender, address(this)) >= amount, "Insufficient allowance");
        
        // Check if user already has a bet on this match
        require(matchUserBets[matchId][msg.sender].user == address(0), "User already has a bet on this match");
        
        // Transfer FLR tokens from user to contract
        flareToken.safeTransferFrom(msg.sender, address(this), amount);
        
        // Get current odds for the match (this would come from FTSO)
        uint256 currentOdds = getCurrentOdds(matchId);
        
        // Create bet
        Bet memory newBet = Bet({
            user: msg.sender,
            matchId: matchId,
            amount: amount,
            odds: currentOdds,
            prediction: prediction,
            isSettled: false,
            isWon: false,
            timestamp: block.timestamp
        });
        
        // Store bet
        userBets[msg.sender].push(newBet);
        matchUserBets[matchId][msg.sender] = newBet;
        
        // Update match statistics
        matches[matchId].totalBets++;
        matches[matchId].totalAmount += amount;
        
        emit BetPlaced(msg.sender, matchId, amount, prediction, currentOdds);
    }
    
    /**
     * @dev Set match result via FDC integration
     * @param matchId ID of the match
     * @param result Final result of the match
     */
    function setMatchResult(uint256 matchId, BetOutcome result)
        external
        onlyFDCProvider
        matchExists(matchId)
        matchNotFinished(matchId)
    {
        require(block.timestamp >= matches[matchId].startTime, "Match has not started yet");
        
        matches[matchId].result = result;
        matches[matchId].isFinished = true;
        matches[matchId].isActive = false;
        matches[matchId].matchStatus = "Finished";
        matches[matchId].lastUpdated = block.timestamp;
        
        emit MatchResultSet(matchId, result);
        
        // Settle all bets for this match
        settleMatchBets(matchId);
    }
    
    /**
     * @dev Settle all bets for a finished match
     * @param matchId ID of the match
     */
    function settleMatchBets(uint256 matchId) internal {
        Match storage matchData = matches[matchId];
        
        // This would iterate through all bets and settle them
        // For gas efficiency, we'll implement a different approach
        // Users will need to call claimWinnings() to get their rewards
    }
    
    /**
     * @dev Claim winnings for a specific bet
     * @param matchId ID of the match
     */
    function claimWinnings(uint256 matchId) 
        external 
        nonReentrant 
        matchExists(matchId)
    {
        require(matches[matchId].isFinished, "Match is not finished yet");
        
        Bet storage bet = matchUserBets[matchId][msg.sender];
        require(bet.user == msg.sender, "No bet found for this user and match");
        require(!bet.isSettled, "Bet already settled");
        
        bet.isSettled = true;
        
        // Check if user won
        if (bet.prediction == matches[matchId].result) {
            bet.isWon = true;
            
            // Calculate payout: (odds * amount staked) - house fee
            // Odds are stored as basis points (e.g., 200 = 2.0x)
            uint256 grossPayout = (bet.odds * bet.amount) / 100;
            uint256 houseFee = (grossPayout * houseFeePercentage) / 10000;
            uint256 netPayout = grossPayout - houseFee;
            
            // Transfer winnings to user
            flareToken.safeTransfer(msg.sender, netPayout);
            
            emit BetSettled(msg.sender, matchId, true, netPayout);
        } else {
            bet.isWon = false;
            emit BetSettled(msg.sender, matchId, false, 0);
        }
    }
    
    /**
     * @dev Get current odds for a match (placeholder for FTSO integration)
     * @param matchId ID of the match
     * @return Current odds
     */
    function getCurrentOdds(uint256 matchId) internal view returns (uint256) {
        // This would integrate with Flare's FTSO to get real-time odds
        // For now, return a default value
        return 200; // 2.0x odds
    }
    
    /**
     * @dev Trigger API sync (only owner or FDC provider)
     */
    function triggerAPISync() external onlyOwnerOrFDCProvider onlyWhenAPIEnabled {
        require(block.timestamp >= lastAPISync + apiSyncInterval, "API sync too frequent");
        
        lastAPISync = block.timestamp;
        emit APISyncTriggered(block.timestamp, 0); // Placeholder match count
    }
    
    /**
     * @dev Withdraw FLR tokens from contract (only owner)
     * @param amount Amount to withdraw
     */
    function withdrawFunds(uint256 amount) external onlyOwner {
        require(amount <= flareToken.balanceOf(address(this)), "Insufficient contract balance");
        flareToken.safeTransfer(owner(), amount);
        emit FundsWithdrawn(owner(), amount);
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
     * @dev Update betting limits (only owner)
     * @param _minBetAmount New minimum bet amount
     * @param _maxBetAmount New maximum bet amount
     */
    function updateBettingLimits(uint256 _minBetAmount, uint256 _maxBetAmount) external onlyOwner {
        require(_minBetAmount < _maxBetAmount, "Min bet must be less than max bet");
        minBetAmount = _minBetAmount;
        maxBetAmount = _maxBetAmount;
    }
    
    /**
     * @dev Update house fee percentage (only owner)
     * @param _houseFeePercentage New house fee percentage (in basis points)
     */
    function updateHouseFee(uint256 _houseFeePercentage) external onlyOwner {
        require(_houseFeePercentage <= 1000, "House fee cannot exceed 10%");
        houseFeePercentage = _houseFeePercentage;
    }
    
    /**
     * @dev Get user's bet for a specific match
     * @param matchId ID of the match
     * @param user Address of the user
     * @return Bet information
     */
    function getUserBet(uint256 matchId, address user) external view returns (Bet memory) {
        return matchUserBets[matchId][user];
    }
    
    /**
     * @dev Get all bets for a user
     * @param user Address of the user
     * @return Array of user's bets
     */
    function getUserBets(address user) external view returns (Bet[] memory) {
        return userBets[user];
    }
    
    /**
     * @dev Get match information
     * @param matchId ID of the match
     * @return Match information
     */
    function getMatch(uint256 matchId) external view returns (Match memory) {
        return matches[matchId];
    }
    
    /**
     * @dev Get contract statistics
     * @return Total matches, total bets, total amount
     */
    function getContractStats() external view returns (uint256, uint256, uint256) {
        uint256 totalMatches = nextMatchId - 1;
        uint256 totalBets = 0;
        uint256 totalAmount = 0;
        
        // This would iterate through all matches to calculate totals
        // For gas efficiency, we'll return placeholder values
        return (totalMatches, totalBets, totalAmount);
    }
    
    // Modifiers
    modifier onlyOwnerOrFDCProvider() {
        require(
            msg.sender == owner() || msg.sender == fdcProvider,
            "Only owner or FDC provider can call this"
        );
        _;
    }
}
