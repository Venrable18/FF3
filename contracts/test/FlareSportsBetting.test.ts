import { SignerWithAddress } from "@nomicfoundation/hardhat-ethers/signers";
import { expect } from "chai";
import { ethers } from "hardhat";
import {
    FlareFDCIntegration,
    FlareFTSOIntegration,
    FlareSportsBetting,
    MockFLRToken
} from "../typechain-types";

describe("Flare Sports Betting System", function () {
  let mockFLRToken: MockFLRToken;
  let ftsoIntegration: FlareFTSOIntegration;
  let fdcIntegration: FlareFDCIntegration;
  let sportsBetting: FlareSportsBetting;
  let owner: SignerWithAddress;
  let user1: SignerWithAddress;
  let user2: SignerWithAddress;
  let ftsoProvider: SignerWithAddress;
  let fdcProvider: SignerWithAddress;
  let matchId: number;

  beforeEach(async function () {
    // Get signers
    [owner, user1, user2, ftsoProvider, fdcProvider] = await ethers.getSigners();

    // Deploy contracts
    const MockFLRTokenFactory = await ethers.getContractFactory("MockFLRToken");
    mockFLRToken = await MockFLRTokenFactory.deploy();
    await mockFLRToken.waitForDeployment();

    const FlareFTSOIntegrationFactory = await ethers.getContractFactory("FlareFTSOIntegration");
    ftsoIntegration = await FlareFTSOIntegrationFactory.deploy();
    await ftsoIntegration.waitForDeployment();

    const FlareFDCIntegrationFactory = await ethers.getContractFactory("FlareFDCIntegration");
    fdcIntegration = await FlareFDCIntegrationFactory.deploy();
    await fdcIntegration.waitForDeployment();

    const mockFLRTokenAddress = await mockFLRToken.getAddress();
    const FlareSportsBettingFactory = await ethers.getContractFactory("FlareSportsBetting");
    sportsBetting = await FlareSportsBettingFactory.deploy(mockFLRTokenAddress);
    await sportsBetting.waitForDeployment();

    // Get contract addresses
    const ftsoIntegrationAddress = await ftsoIntegration.getAddress();
    const fdcIntegrationAddress = await fdcIntegration.getAddress();
    const sportsBettingAddress = await sportsBetting.getAddress();

    // Set up integrations
    await sportsBetting.setFTSOProvider(ftsoIntegrationAddress);
    await sportsBetting.setFDCProvider(fdcProvider.address);

    // Add providers
    await ftsoIntegration.addFTSOProvider(ftsoProvider.address);
    await fdcIntegration.addFDCProvider(fdcProvider.address, ["api-football.com"]);

    // Mint tokens to users
    await mockFLRToken.mint(user1.address, ethers.parseEther("1000"));
    await mockFLRToken.mint(user2.address, ethers.parseEther("1000"));

    // Approve tokens for betting contract
    await mockFLRToken.connect(user1).approve(sportsBettingAddress, ethers.parseEther("1000"));
    await mockFLRToken.connect(user2).approve(sportsBettingAddress, ethers.parseEther("1000"));

    // Create a match with a start time in the future
    const currentBlock = await ethers.provider.getBlock("latest");
    const futureTime = currentBlock!.timestamp + 120; // 2 minutes from current block
    await sportsBetting.createMatch("Manchester United", "Liverpool", futureTime);
    matchId = 1;
  });

  describe("Contract Deployment", function () {
    it("Should deploy all contracts successfully", async function () {
      expect(await mockFLRToken.name()).to.equal("Mock Flare Token");
      expect(await mockFLRToken.symbol()).to.equal("FLR");
      const mockFLRTokenAddress = await mockFLRToken.getAddress();
      expect(await sportsBetting.flareToken()).to.equal(mockFLRTokenAddress);
    });

    it("Should set correct FTSO and FDC providers", async function () {
      const ftsoIntegrationAddress = await ftsoIntegration.getAddress();
      expect(await sportsBetting.ftsoProvider()).to.equal(ftsoIntegrationAddress);
      expect(await sportsBetting.fdcProvider()).to.equal(fdcProvider.address);
    });
  });

  describe("Match Management", function () {
    it("Should create matches successfully", async function () {
      const match = await sportsBetting.getMatch(matchId);
      expect(match.teamA).to.equal("Manchester United");
      expect(match.teamB).to.equal("Liverpool");
      expect(match.isActive).to.be.true;
      expect(match.isFinished).to.be.false;
    });

    it("Should only allow owner to create matches", async function () {
      const futureTime = Math.floor(Date.now() / 1000) + 3600;
      await expect(
        sportsBetting.connect(user1).createMatch("Team A", "Team B", futureTime)
      ).to.be.revertedWithCustomError(sportsBetting, "OwnableUnauthorizedAccount");
    });
  });

  describe("FTSO Integration", function () {
    it("Should allow FTSO providers to update odds", async function () {
      await ftsoIntegration.connect(ftsoProvider).updateOdds(
        matchId,
        200, // 2.0x odds for home win
        300, // 3.0x odds for away win
        400  // 4.0x odds for draw
      );

      const odds = await ftsoIntegration.getMatchOdds(matchId);
      expect(odds.homeWinOdds).to.equal(200);
      expect(odds.awayWinOdds).to.equal(300);
      expect(odds.drawOdds).to.equal(400);
    });

    it("Should not allow non-FTSO providers to update odds", async function () {
      await expect(
        ftsoIntegration.connect(user1).updateOdds(matchId, 200, 300, 400)
      ).to.be.revertedWith("Only active FTSO provider can call this");
    });
  });

  describe("Betting Functionality", function () {
    beforeEach(async function () {
      // Set odds first
      await ftsoIntegration.connect(ftsoProvider).updateOdds(matchId, 200, 300, 400);
    });

    it("Should allow users to place bets", async function () {
      const betAmount = ethers.parseEther("10");
      await sportsBetting.connect(user1).placeBet(matchId, 0, betAmount); // 0 = home win

      const bet = await sportsBetting.getUserBet(matchId, user1.address);
      expect(bet.user).to.equal(user1.address);
      expect(bet.amount).to.equal(betAmount);
      expect(bet.prediction).to.equal(0);
    });

    it("Should prevent users from betting twice on the same match", async function () {
      const betAmount = ethers.parseEther("10");
      await sportsBetting.connect(user1).placeBet(matchId, 0, betAmount);

      await expect(
        sportsBetting.connect(user1).placeBet(matchId, 1, betAmount)
      ).to.be.revertedWith("User already has a bet on this match");
    });

    it("Should enforce minimum and maximum bet amounts", async function () {
      const minBet = await sportsBetting.minBetAmount();
      const maxBet = await sportsBetting.maxBetAmount();

      // Try to bet below minimum
      await expect(
        sportsBetting.connect(user1).placeBet(matchId, 0, minBet - ethers.parseEther("0.1"))
      ).to.be.revertedWith("Bet amount below minimum");

      // Try to bet above maximum
      await expect(
        sportsBetting.connect(user1).placeBet(matchId, 0, maxBet + ethers.parseEther("1"))
      ).to.be.revertedWith("Bet amount above maximum");
    });
  });

  describe("FDC Integration and Result Settlement", function () {
    beforeEach(async function () {
      // Set odds and place bets
      await ftsoIntegration.connect(ftsoProvider).updateOdds(matchId, 200, 300, 400);
      await sportsBetting.connect(user1).placeBet(matchId, 0, ethers.parseEther("10")); // Bet on home win
      await sportsBetting.connect(user2).placeBet(matchId, 1, ethers.parseEther("10")); // Bet on away win
    });

    it("Should allow FDC providers to set match results", async function () {
      await fdcIntegration.connect(fdcProvider).setMatchResult(
        matchId,
        2, // Home score
        1, // Away score
        "api-football.com",
        ethers.keccak256(ethers.toUtf8Bytes("result"))
      );

      const result = await fdcIntegration.getMatchResult(matchId);
      expect(result.homeScore).to.equal(2);
      expect(result.awayScore).to.equal(1);
      expect(result.outcome).to.equal(0); // Home win
      expect(result.isValid).to.be.true;
    });

    it("Should not allow non-FDC providers to set results", async function () {
      await expect(
        fdcIntegration.connect(user1).setMatchResult(
          matchId,
          2,
          1,
          "api-football.com",
          ethers.keccak256(ethers.toUtf8Bytes("result"))
        )
      ).to.be.revertedWith("Only active FDC provider can call this");
    });

    it("Should calculate correct payouts for winning bets", async function () {
      // Advance blockchain time to after match start
      await ethers.provider.send("evm_increaseTime", [120]); // Advance 2 minutes
      await ethers.provider.send("evm_mine");
      
      // Set result: Home team wins (2-1)
      await sportsBetting.connect(fdcProvider).setMatchResult(matchId, 0); // 0 = home win

      // User1 bet on home win (should win)
      const user1BalanceBefore = await mockFLRToken.balanceOf(user1.address);
      await sportsBetting.connect(user1).claimWinnings(matchId);
      const user1BalanceAfter = await mockFLRToken.balanceOf(user1.address);

      // Calculate expected payout: (odds * amount) - house fee
      // Odds: 200 (2.0x), Amount: 10 FLR, House fee: 2.5%
      // Gross payout: (200 * 10) / 100 = 20 FLR
      // House fee: 20 * 2.5% = 0.5 FLR
      // Net payout: 19.5 FLR
      const expectedPayout = ethers.parseEther("19.5");
      expect(user1BalanceAfter - user1BalanceBefore).to.equal(expectedPayout);
    });

    it("Should not pay out for losing bets", async function () {
      // Advance blockchain time to after match start
      await ethers.provider.send("evm_increaseTime", [120]); // Advance 2 minutes
      await ethers.provider.send("evm_mine");
      
      // Set result: Home team wins (2-1)
      await sportsBetting.connect(fdcProvider).setMatchResult(matchId, 0); // 0 = home win

      // User2 bet on away win (should lose)
      const user2BalanceBefore = await mockFLRToken.balanceOf(user2.address);
      await sportsBetting.connect(user2).claimWinnings(matchId);
      const user2BalanceAfter = await mockFLRToken.balanceOf(user2.address);

      // No payout for losing bet
      expect(user2BalanceAfter).to.equal(user2BalanceBefore);
    });
  });

  describe("Contract Administration", function () {
    it("Should allow owner to pause and unpause contract", async function () {
      await sportsBetting.pause();
      expect(await sportsBetting.paused()).to.be.true;

      await sportsBetting.unpause();
      expect(await sportsBetting.paused()).to.be.false;
    });

    it("Should allow owner to update betting limits", async function () {
      const newMinBet = ethers.parseEther("5");
      const newMaxBet = ethers.parseEther("500");
      
      await sportsBetting.updateBettingLimits(newMinBet, newMaxBet);
      
      expect(await sportsBetting.minBetAmount()).to.equal(newMinBet);
      expect(await sportsBetting.maxBetAmount()).to.equal(newMaxBet);
    });

    it("Should allow owner to update house fee", async function () {
      const newFee = 300; // 3%
      await sportsBetting.updateHouseFee(newFee);
      expect(await sportsBetting.houseFeePercentage()).to.equal(newFee);
    });

    it("Should only allow owner to call admin functions", async function () {
      await expect(
        sportsBetting.connect(user1).pause()
      ).to.be.revertedWithCustomError(sportsBetting, "OwnableUnauthorizedAccount");

      await expect(
        sportsBetting.connect(user1).updateBettingLimits(
          ethers.parseEther("5"),
          ethers.parseEther("500")
        )
      ).to.be.revertedWithCustomError(sportsBetting, "OwnableUnauthorizedAccount");
    });
  });

  describe("Edge Cases and Error Handling", function () {
    it("Should handle invalid match IDs", async function () {
      await expect(
        sportsBetting.getMatch(999)
      ).to.not.be.reverted; // Should return empty match data
    });

    it("Should prevent betting on finished matches", async function () {
      // Advance blockchain time to after match start
      await ethers.provider.send("evm_increaseTime", [120]); // Advance 2 minutes
      await ethers.provider.send("evm_mine");
      
      // Set result first
      await sportsBetting.connect(fdcProvider).setMatchResult(matchId, 0); // 0 = home win

      // Try to bet on finished match
      await expect(
        sportsBetting.connect(user1).placeBet(matchId, 0, ethers.parseEther("10"))
      ).to.be.revertedWith("Match is not active");
    });

    it("Should prevent claiming winnings before match is finished", async function () {
      await expect(
        sportsBetting.connect(user1).claimWinnings(matchId)
      ).to.be.revertedWith("Match is not finished yet");
    });
  });
});
