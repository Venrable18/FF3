import { expect } from "chai";
import { ethers } from "hardhat";

describe("Simple Contract Deployment Test", function () {
  it("Should deploy MockFLRToken successfully", async function () {
    const MockFLRTokenFactory = await ethers.getContractFactory("MockFLRToken");
    const mockFLRToken = await MockFLRTokenFactory.deploy();
    await mockFLRToken.waitForDeployment();
    
    expect(await mockFLRToken.name()).to.equal("Mock Flare Token");
    expect(await mockFLRToken.symbol()).to.equal("FLR");
  });

  it("Should deploy FlareFTSOIntegration successfully", async function () {
    const FlareFTSOIntegrationFactory = await ethers.getContractFactory("FlareFTSOIntegration");
    const ftsoIntegration = await FlareFTSOIntegrationFactory.deploy();
    await ftsoIntegration.waitForDeployment();
    
    expect(await ftsoIntegration.getAddress()).to.not.equal(ethers.ZeroAddress);
  });

  it("Should deploy FlareFDCIntegration successfully", async function () {
    const FlareFDCIntegrationFactory = await ethers.getContractFactory("FlareFDCIntegration");
    const fdcIntegration = await FlareFDCIntegrationFactory.deploy();
    await fdcIntegration.waitForDeployment();
    
    expect(await fdcIntegration.getAddress()).to.not.equal(ethers.ZeroAddress);
  });

  it("Should deploy FlareSportsBetting successfully", async function () {
    const MockFLRTokenFactory = await ethers.getContractFactory("MockFLRToken");
    const mockFLRToken = await MockFLRTokenFactory.deploy();
    await mockFLRToken.waitForDeployment();
    
    const mockFLRTokenAddress = await mockFLRToken.getAddress();

    const FlareSportsBettingFactory = await ethers.getContractFactory("FlareSportsBetting");
    const sportsBetting = await FlareSportsBettingFactory.deploy(mockFLRTokenAddress);
    await sportsBetting.waitForDeployment();
    
    const sportsBettingAddress = await sportsBetting.getAddress();
    
    expect(sportsBettingAddress).to.not.equal(ethers.ZeroAddress);
    expect(await sportsBetting.flareToken()).to.equal(mockFLRTokenAddress);
  });
});
