import { SignerWithAddress } from "@ethersproject/contracts";
import { expect } from "chai";
import { ethers } from "hardhat";
import type { SimpleFootballAPI, SimpleFootballAPIFactory } from "../typechain-types";

describe("Simple Football API Contract", function () {
  let simpleAPI: SimpleFootballAPI;
  let owner: SignerWithAddress;
  let authorizedCaller: SignerWithAddress;
  let unauthorizedCaller: SignerWithAddress;
  let simpleAPIFactory: SimpleFootballAPIFactory;

  beforeEach(async function () {
    [owner, authorizedCaller, unauthorizedCaller] = await ethers.getSigners();
    
    // Deploy contract
    simpleAPIFactory = await ethers.getContractFactory("SimpleFootballAPI");
    simpleAPI = await simpleAPIFactory.deploy();
    await simpleAPI.waitForDeployment();
  });

  describe("Deployment", function () {
    it("Should deploy with correct owner", async function () {
      expect(await simpleAPI.owner()).to.equal(owner.address);
    });
  });

  describe("Access Control", function () {
    it("Should allow owner to add authorized caller", async function () {
      await simpleAPI.addCaller(authorizedCaller.address);
      expect(await simpleAPI.authorizedCallers(authorizedCaller.address)).to.equal(true);
    });

    it("Should allow owner to remove authorized caller", async function () {
      await simpleAPI.addCaller(authorizedCaller.address);
      await simpleAPI.removeCaller(authorizedCaller.address);
      expect(await simpleAPI.authorizedCallers(authorizedCaller.address)).to.equal(false);
    });

    it("Should not allow non-owner to add caller", async function () {
      await expect(
        simpleAPI.connect(unauthorizedCaller).addCaller(authorizedCaller.address)
      ).to.be.revertedWithCustomError(simpleAPI, "OwnableUnauthorizedAccount");
    });
  });

  describe("Adding Matches", function () {
    beforeEach(async function () {
      await simpleAPI.addCaller(authorizedCaller.address);
    });

    it("Should add a match successfully", async function () {
      const date = 20241201;
      const matchTime = Math.floor(Date.now() / 1000) + 3600;
      
      await simpleAPI.connect(authorizedCaller).addMatch(
        1, "Manchester United", "Liverpool", matchTime, "Scheduled", date
      );
      
      const match = await simpleAPI.getMatch(1);
      expect(match.homeTeam).to.equal("Manchester United");
      expect(match.awayTeam).to.equal("Liverpool");
      expect(match.status).to.equal("Scheduled");
    });

    it("Should not allow adding duplicate match ID", async function () {
      const date = 20241201;
      const matchTime = Math.floor(Date.now() / 1000) + 3600;
      
      await simpleAPI.connect(authorizedCaller).addMatch(
        1, "Manchester United", "Liverpool", matchTime, "Scheduled", date
      );
      
      await expect(
        simpleAPI.connect(authorizedCaller).addMatch(
          1, "Arsenal", "Chelsea", matchTime, "Scheduled", date
        )
      ).to.be.revertedWith("Match already exists");
    });

    it("Should not allow empty team names", async function () {
      const date = 20241201;
      const matchTime = Math.floor(Date.now() / 1000) + 3600;
      
      await expect(
        simpleAPI.connect(authorizedCaller).addMatch(
          1, "", "Liverpool", matchTime, "Scheduled", date
        )
      ).to.be.revertedWith("Home team required");
      
      await expect(
        simpleAPI.connect(authorizedCaller).addMatch(
          1, "Manchester United", "", matchTime, "Scheduled", date
        )
      ).to.be.revertedWith("Away team required");
    });

    it("Should not allow unauthorized users to add matches", async function () {
      const date = 20241201;
      const matchTime = Math.floor(Date.now() / 1000) + 3600;
      
      await expect(
        simpleAPI.connect(unauthorizedCaller).addMatch(
          1, "Manchester United", "Liverpool", matchTime, "Scheduled", date
        )
      ).to.be.revertedWith("Not authorized");
    });
  });

  describe("Date Filtering", function () {
    beforeEach(async function () {
      await simpleAPI.addCaller(authorizedCaller.address);
      
      // Add matches for different dates
      const date1 = 20241201;
      const date2 = 20241202;
      const matchTime = Math.floor(Date.now() / 1000) + 3600;
      
      await simpleAPI.connect(authorizedCaller).addMatch(
        1, "Manchester United", "Liverpool", matchTime, "Scheduled", date1
      );
      
      await simpleAPI.connect(authorizedCaller).addMatch(
        2, "Arsenal", "Chelsea", matchTime, "Scheduled", date1
      );
      
      await simpleAPI.connect(authorizedCaller).addMatch(
        3, "Barcelona", "Real Madrid", matchTime, "Scheduled", date2
      );
    });

    it("Should get matches by date", async function () {
      const date1 = 20241201;
      const matchIds = await simpleAPI.getMatchesByDate(date1);
      
      expect(matchIds.length).to.equal(2);
      expect(matchIds[0]).to.equal(1);
      expect(matchIds[1]).to.equal(2);
    });

    it("Should get correct match count for date", async function () {
      const date1 = 20241201;
      const date2 = 20241202;
      
      expect(await simpleAPI.getMatchCount(date1)).to.equal(2);
      expect(await simpleAPI.getMatchCount(date2)).to.equal(1);
    });

    it("Should check if date has matches", async function () {
      const date1 = 20241201;
      const date3 = 20241203; // No matches
      
      expect(await simpleAPI.hasMatches(date1)).to.equal(true);
      expect(await simpleAPI.hasMatches(date3)).to.equal(false);
    });

    it("Should return empty array for date with no matches", async function () {
      const date3 = 20241203; // No matches
      const matchIds = await simpleAPI.getMatchesByDate(date3);
      
      expect(matchIds.length).to.equal(0);
    });
  });

  describe("Getting Match Info", function () {
    beforeEach(async function () {
      await simpleAPI.addCaller(authorizedCaller.address);
      
      const date = 20241201;
      const matchTime = Math.floor(Date.now() / 1000) + 3600;
      
      await simpleAPI.connect(authorizedCaller).addMatch(
        1, "Manchester United", "Liverpool", matchTime, "Scheduled", date
      );
    });

    it("Should get match by ID", async function () {
      const match = await simpleAPI.getMatch(1);
      
      expect(match.matchId).to.equal(1);
      expect(match.homeTeam).to.equal("Manchester United");
      expect(match.awayTeam).to.equal("Liverpool");
      expect(match.status).to.equal("Scheduled");
      expect(match.exists).to.equal(true);
    });

    it("Should revert for non-existent match", async function () {
      await expect(
        simpleAPI.getMatch(999)
      ).to.be.revertedWith("Match not found");
    });
  });

  describe("Events", function () {
    beforeEach(async function () {
      await simpleAPI.addCaller(authorizedCaller.address);
    });

    it("Should emit MatchAdded event", async function () {
      const date = 20241201;
      const matchTime = Math.floor(Date.now() / 1000) + 3600;
      
      await expect(
        simpleAPI.connect(authorizedCaller).addMatch(
          1, "Manchester United", "Liverpool", matchTime, "Scheduled", date
        )
      ).to.emit(simpleAPI, "MatchAdded")
        .withArgs(1, "Manchester United", "Liverpool", date);
    });

    it("Should emit DateFiltered event", async function () {
      const date = 20241201;
      const matchTime = Math.floor(Date.now() / 1000) + 3600;
      
      await expect(
        simpleAPI.connect(authorizedCaller).addMatch(
          1, "Manchester United", "Liverpool", matchTime, "Scheduled", date
        )
      ).to.emit(simpleAPI, "DateFiltered")
        .withArgs(date, 1);
    });
  });
});
