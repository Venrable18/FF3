import { SignerWithAddress } from "@ethersproject/contracts";
import { expect } from "chai";
import { ethers } from "hardhat";
import type {
    MockFLRToken,
    MockFLRTokenFactory,
    RapidAPIIntegration,
    RapidAPIIntegrationFactory
} from "../typechain-types";

describe("RapidAPI Integration Contract", function () {
  let rapidAPIIntegration: RapidAPIIntegration;
  let mockFLRToken: MockFLRToken;
  let owner: SignerWithAddress;
  let authorizedCaller: SignerWithAddress;
  let unauthorizedCaller: SignerWithAddress;
  let rapidAPIIntegrationFactory: RapidAPIIntegrationFactory;
  let mockFLRTokenFactory: MockFLRTokenFactory;

  beforeEach(async function () {
    [owner, authorizedCaller, unauthorizedCaller] = await ethers.getSigners();
    
    // Deploy contracts
    rapidAPIIntegrationFactory = await ethers.getContractFactory("RapidAPIIntegration");
    rapidAPIIntegration = await rapidAPIIntegrationFactory.deploy();
    await rapidAPIIntegration.waitForDeployment();
    
    mockFLRTokenFactory = await ethers.getContractFactory("MockFLRToken");
    mockFLRToken = await mockFLRTokenFactory.deploy();
    await mockFLRToken.waitForDeployment();
  });

  describe("Deployment", function () {
    it("Should deploy with correct owner", async function () {
      expect(await rapidAPIIntegration.owner()).to.equal(owner.address);
    });

    it("Should initialize with supported leagues", async function () {
      const leagues = await rapidAPIIntegration.getSupportedLeagues();
      expect(leagues.length).to.equal(7);
      expect(leagues[0]).to.equal("Premier League");
      expect(leagues[6]).to.equal("Europa League");
    });

    it("Should initialize with correct sync interval", async function () {
      expect(await rapidAPIIntegration.minSyncInterval()).to.equal(300); // 5 minutes
    });

    it("Should start with auto sync disabled", async function () {
      expect(await rapidAPIIntegration.autoSyncEnabled()).to.equal(false);
    });
  });

  describe("Access Control", function () {
    it("Should allow owner to add authorized caller", async function () {
      await rapidAPIIntegration.addAuthorizedCaller(authorizedCaller.address);
      expect(await rapidAPIIntegration.authorizedCallers(authorizedCaller.address)).to.equal(true);
    });

    it("Should allow owner to remove authorized caller", async function () {
      await rapidAPIIntegration.addAuthorizedCaller(authorizedCaller.address);
      await rapidAPIIntegration.removeAuthorizedCaller(authorizedCaller.address);
      expect(await rapidAPIIntegration.authorizedCallers(authorizedCaller.address)).to.equal(false);
    });

    it("Should not allow non-owner to add authorized caller", async function () {
      await expect(
        rapidAPIIntegration.connect(unauthorizedCaller).addAuthorizedCaller(authorizedCaller.address)
      ).to.be.revertedWithCustomError(rapidAPIIntegration, "OwnableUnauthorizedAccount");
    });

    it("Should not allow non-owner to remove authorized caller", async function () {
      await rapidAPIIntegration.addAuthorizedCaller(authorizedCaller.address);
      await expect(
        rapidAPIIntegration.connect(unauthorizedCaller).removeAuthorizedCaller(authorizedCaller.address)
      ).to.be.revertedWithCustomError(rapidAPIIntegration, "OwnableUnauthorizedAccount");
    });
  });

  describe("League Management", function () {
    it("Should allow owner to add new league", async function () {
      await rapidAPIIntegration.addLeague("New League");
      expect(await rapidAPIIntegration.isLeagueSupported("New League")).to.equal(true);
    });

    it("Should allow owner to remove league", async function () {
      await rapidAPIIntegration.removeLeague("Premier League");
      expect(await rapidAPIIntegration.isLeagueSupported("Premier League")).to.equal(false);
    });

    it("Should not allow non-owner to add league", async function () {
      await expect(
        rapidAPIIntegration.connect(unauthorizedCaller).addLeague("New League")
      ).to.be.revertedWithCustomError(rapidAPIIntegration, "OwnableUnauthorizedAccount");
    });

    it("Should not allow non-owner to remove league", async function () {
      await expect(
        rapidAPIIntegration.connect(unauthorizedCaller).removeLeague("Premier League")
      ).to.be.revertedWithCustomError(rapidAPIIntegration, "OwnableUnauthorizedAccount");
    });

    it("Should not allow adding empty league name", async function () {
      await expect(
        rapidAPIIntegration.addLeague("")
      ).to.be.revertedWith("League name cannot be empty");
    });

    it("Should not allow removing non-existent league", async function () {
      await expect(
        rapidAPIIntegration.removeLeague("Non-existent League")
      ).to.be.revertedWith("League not supported");
    });
  });

  describe("Configuration Management", function () {
    it("Should allow owner to set sync interval", async function () {
      await rapidAPIIntegration.setMinSyncInterval(600); // 10 minutes
      expect(await rapidAPIIntegration.minSyncInterval()).to.equal(600);
    });

    it("Should not allow setting sync interval below 60 seconds", async function () {
      await expect(
        rapidAPIIntegration.setMinSyncInterval(30)
      ).to.be.revertedWith("Interval must be at least 1 minute");
    });

    it("Should allow owner to enable auto sync", async function () {
      await rapidAPIIntegration.setAutoSync(true);
      expect(await rapidAPIIntegration.autoSyncEnabled()).to.equal(true);
    });

    it("Should not allow non-owner to set sync interval", async function () {
      await expect(
        rapidAPIIntegration.connect(unauthorizedCaller).setMinSyncInterval(600)
      ).to.be.revertedWithCustomError(rapidAPIIntegration, "OwnableUnauthorizedAccount");
    });

    it("Should not allow non-owner to set auto sync", async function () {
      await expect(
        rapidAPIIntegration.connect(unauthorizedCaller).setAutoSync(true)
      ).to.be.revertedWithCustomError(rapidAPIIntegration, "OwnableUnauthorizedAccount");
    });
  });

  describe("API Data Processing", function () {
    beforeEach(async function () {
      await rapidAPIIntegration.addAuthorizedCaller(authorizedCaller.address);
    });

    it("Should process date filtered matches", async function () {
      const date = 20241201; // December 1, 2024
      const matchData = [
        {
          matchId: 1,
          homeTeam: "Manchester United",
          awayTeam: "Liverpool",
          homeScore: 0,
          awayScore: 0,
          matchTime: Math.floor(Date.now() / 1000) + 3600,
          status: "Scheduled",
          league: "Premier League",
          season: "2024/25",
          country: "England",
          venue: "Old Trafford",
          isValid: true,
          lastUpdated: Math.floor(Date.now() / 1000)
        }
      ];

      await rapidAPIIntegration.connect(authorizedCaller).processDateFilteredMatches(date, matchData);
      
      const dateFilter = await rapidAPIIntegration.getDateFilter(date);
      expect(dateFilter.isProcessed).to.equal(true);
      expect(dateFilter.matchCount).to.equal(1);
      expect(dateFilter.matchIds[0]).to.equal(1);
    });

    it("Should not allow processing without authorization", async function () {
      const date = 20241201;
      const matchData = [
        {
          matchId: 1,
          homeTeam: "Manchester United",
          awayTeam: "Liverpool",
          homeScore: 0,
          awayScore: 0,
          matchTime: Math.floor(Date.now() / 1000) + 3600,
          status: "Scheduled",
          league: "Premier League",
          season: "2024/25",
          country: "England",
          venue: "Old Trafford",
          isValid: true,
          lastUpdated: Math.floor(Date.now() / 1000)
        }
      ];

      await expect(
        rapidAPIIntegration.connect(unauthorizedCaller).processDateFilteredMatches(date, matchData)
      ).to.be.revertedWith("Only authorized callers can perform this action");
    });

    it("Should not allow processing empty match data", async function () {
      const date = 20241201;
      const matchData: any[] = [];

      await expect(
        rapidAPIIntegration.connect(authorizedCaller).processDateFilteredMatches(date, matchData)
      ).to.be.revertedWith("No match data provided");
    });

    it("Should not allow processing matches with unsupported league", async function () {
      const date = 20241201;
      const matchData = [
        {
          matchId: 1,
          homeTeam: "Team A",
          awayTeam: "Team B",
          homeScore: 0,
          awayScore: 0,
          matchTime: Math.floor(Date.now() / 1000) + 3600,
          status: "Scheduled",
          league: "Unsupported League",
          season: "2024/25",
          country: "Country",
          venue: "Venue",
          isValid: true,
          lastUpdated: Math.floor(Date.now() / 1000)
        }
      ];

      await expect(
        rapidAPIIntegration.connect(authorizedCaller).processDateFilteredMatches(date, matchData)
      ).to.be.revertedWith("League not supported");
    });

    it("Should not allow processing matches with invalid team names", async function () {
      const date = 20241201;
      const matchData = [
        {
          matchId: 1,
          homeTeam: "",
          awayTeam: "Liverpool",
          homeScore: 0,
          awayScore: 0,
          matchTime: Math.floor(Date.now() / 1000) + 3600,
          status: "Scheduled",
          league: "Premier League",
          season: "2024/25",
          country: "England",
          venue: "Old Trafford",
          isValid: true,
          lastUpdated: Math.floor(Date.now() / 1000)
        }
      ];

      await expect(
        rapidAPIIntegration.connect(authorizedCaller).processDateFilteredMatches(date, matchData)
      ).to.be.revertedWith("Invalid home team");
    });

    it("Should enforce sync interval", async function () {
      const date = 20241201;
      const matchData = [
        {
          matchId: 1,
          homeTeam: "Manchester United",
          awayTeam: "Liverpool",
          homeScore: 0,
          awayScore: 0,
          matchTime: Math.floor(Date.now() / 1000) + 3600,
          status: "Scheduled",
          league: "Premier League",
          season: "2024/25",
          country: "England",
          venue: "Old Trafford",
          isValid: true,
          lastUpdated: Math.floor(Date.now() / 1000)
        }
      ];

      // First sync should work
      await rapidAPIIntegration.connect(authorizedCaller).processDateFilteredMatches(date, matchData);
      
      // Second sync too soon should fail
      await expect(
        rapidAPIIntegration.connect(authorizedCaller).processDateFilteredMatches(date, matchData)
      ).to.be.revertedWith("Sync too frequent");
    });
  });

  describe("Match Data Updates", function () {
    beforeEach(async function () {
      await rapidAPIIntegration.addAuthorizedCaller(authorizedCaller.address);
      
      // Create a match first
      const date = 20241201;
      const matchData = [
        {
          matchId: 1,
          homeTeam: "Manchester United",
          awayTeam: "Liverpool",
          homeScore: 0,
          awayScore: 0,
          matchTime: Math.floor(Date.now() / 1000) + 3600,
          status: "Scheduled",
          league: "Premier League",
          season: "2024/25",
          country: "England",
          venue: "Old Trafford",
          isValid: true,
          lastUpdated: Math.floor(Date.now() / 1000)
        }
      ];
      
      await rapidAPIIntegration.connect(authorizedCaller).processDateFilteredMatches(date, matchData);
    });

    it("Should update match data", async function () {
      await rapidAPIIntegration.connect(authorizedCaller).updateMatchData(1, 2, 1, "Live");
      
      const matchData = await rapidAPIIntegration.getMatchData(1);
      expect(matchData.homeScore).to.equal(2);
      expect(matchData.awayScore).to.equal(1);
      expect(matchData.status).to.equal("Live");
    });

    it("Should not allow updating non-existent match", async function () {
      await expect(
        rapidAPIIntegration.connect(authorizedCaller).updateMatchData(999, 1, 0, "Live")
      ).to.be.revertedWith("Match not found");
    });

    it("Should not allow unauthorized updates", async function () {
      await expect(
        rapidAPIIntegration.connect(unauthorizedCaller).updateMatchData(1, 1, 0, "Live")
      ).to.be.revertedWith("Only authorized callers can perform this action");
    });
  });

  describe("Data Retrieval", function () {
    beforeEach(async function () {
      await rapidAPIIntegration.addAuthorizedCaller(authorizedCaller.address);
      
      // Create matches for testing
      const date = 20241201;
      const matchData = [
        {
          matchId: 1,
          homeTeam: "Manchester United",
          awayTeam: "Liverpool",
          homeScore: 0,
          awayScore: 0,
          matchTime: Math.floor(Date.now() / 1000) + 3600,
          status: "Scheduled",
          league: "Premier League",
          season: "2024/25",
          country: "England",
          venue: "Old Trafford",
          isValid: true,
          lastUpdated: Math.floor(Date.now() / 1000)
        },
        {
          matchId: 2,
          homeTeam: "Arsenal",
          awayTeam: "Chelsea",
          homeScore: 0,
          awayScore: 0,
          matchTime: Math.floor(Date.now() / 1000) + 7200,
          status: "Scheduled",
          league: "Premier League",
          season: "2024/25",
          country: "England",
          venue: "Emirates Stadium",
          isValid: true,
          lastUpdated: Math.floor(Date.now() / 1000)
        }
      ];
      
      await rapidAPIIntegration.connect(authorizedCaller).processDateFilteredMatches(date, matchData);
    });

    it("Should get matches by date", async function () {
      const date = 20241201;
      const [matchCount, matchIds] = await rapidAPIIntegration.getMatchesByDate(date);
      
      expect(matchCount).to.equal(2);
      expect(matchIds.length).to.equal(2);
      expect(matchIds[0]).to.equal(1);
      expect(matchIds[1]).to.equal(2);
    });

    it("Should get match data by ID", async function () {
      const matchData = await rapidAPIIntegration.getMatchData(1);
      
      expect(matchData.homeTeam).to.equal("Manchester United");
      expect(matchData.awayTeam).to.equal("Liverpool");
      expect(matchData.league).to.equal("Premier League");
    });

    it("Should check if date is processed", async function () {
      const date = 20241201;
      const isProcessed = await rapidAPIIntegration.isDateProcessed(date);
      
      expect(isProcessed).to.equal(true);
    });

    it("Should get date filter information", async function () {
      const date = 20241201;
      const filterInfo = await rapidAPIIntegration.getDateFilter(date);
      
      expect(filterInfo.date).to.equal(date);
      expect(filterInfo.matchCount).to.equal(2);
      expect(filterInfo.isProcessed).to.equal(true);
    });
  });

  describe("Pause/Unpause", function () {
    it("Should allow owner to pause contract", async function () {
      await rapidAPIIntegration.pause();
      expect(await rapidAPIIntegration.paused()).to.equal(true);
    });

    it("Should allow owner to unpause contract", async function () {
      await rapidAPIIntegration.pause();
      await rapidAPIIntegration.unpause();
      expect(await rapidAPIIntegration.paused()).to.equal(false);
    });

    it("Should not allow non-owner to pause", async function () {
      await expect(
        rapidAPIIntegration.connect(unauthorizedCaller).pause()
      ).to.be.revertedWithCustomError(rapidAPIIntegration, "OwnableUnauthorizedAccount");
    });

    it("Should not allow non-owner to unpause", async function () {
      await rapidAPIIntegration.pause();
      await expect(
        rapidAPIIntegration.connect(unauthorizedCaller).unpause()
      ).to.be.revertedWithCustomError(rapidAPIIntegration, "OwnableUnauthorizedAccount");
    });

    it("Should not allow operations when paused", async function () {
      await rapidAPIIntegration.pause();
      await rapidAPIIntegration.addAuthorizedCaller(authorizedCaller.address);
      
      const date = 20241201;
      const matchData = [
        {
          matchId: 1,
          homeTeam: "Manchester United",
          awayTeam: "Liverpool",
          homeScore: 0,
          awayScore: 0,
          matchTime: Math.floor(Date.now() / 1000) + 3600,
          status: "Scheduled",
          league: "Premier League",
          season: "2024/25",
          country: "England",
          venue: "Old Trafford",
          isValid: true,
          lastUpdated: Math.floor(Date.now() / 1000)
        }
      ];

      await expect(
        rapidAPIIntegration.connect(authorizedCaller).processDateFilteredMatches(date, matchData)
      ).to.be.revertedWith("Contract is paused");
    });
  });

  describe("Events", function () {
    it("Should emit AuthorizedCallerAdded event", async function () {
      await expect(rapidAPIIntegration.addAuthorizedCaller(authorizedCaller.address))
        .to.emit(rapidAPIIntegration, "AuthorizedCallerAdded")
        .withArgs(authorizedCaller.address);
    });

    it("Should emit AuthorizedCallerRemoved event", async function () {
      await rapidAPIIntegration.addAuthorizedCaller(authorizedCaller.address);
      await expect(rapidAPIIntegration.removeAuthorizedCaller(authorizedCaller.address))
        .to.emit(rapidAPIIntegration, "AuthorizedCallerRemoved")
        .withArgs(authorizedCaller.address);
    });

    it("Should emit LeagueAdded event", async function () {
      await expect(rapidAPIIntegration.addLeague("New League"))
        .to.emit(rapidAPIIntegration, "LeagueAdded")
        .withArgs("New League");
    });

    it("Should emit LeagueRemoved event", async function () {
      await expect(rapidAPIIntegration.removeLeague("Premier League"))
        .to.emit(rapidAPIIntegration, "LeagueRemoved")
        .withArgs("Premier League");
    });
  });
});
