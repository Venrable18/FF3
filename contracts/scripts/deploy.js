const { ethers } = require("hardhat");

async function main() {
  console.log("🚀 Deploying Flare Sports Betting Contracts...");

  // Get the deployer account
  const [deployer] = await ethers.getSigners();
  console.log("📝 Deploying contracts with account:", deployer.address);
  console.log("💰 Account balance:", (await deployer.getBalance()).toString());

  // Deploy Mock FLR Token
  console.log("\n🪙 Deploying Mock FLR Token...");
  const MockFLRToken = await ethers.getContractFactory("MockFLRToken");
  const mockFLRToken = await MockFLRToken.deploy();
  await mockFLRToken.deployed();
  console.log("✅ Mock FLR Token deployed to:", mockFLRToken.address);

  // Deploy FTSO Integration Contract
  console.log("\n📊 Deploying FTSO Integration Contract...");
  const FlareFTSOIntegration = await ethers.getContractFactory("FlareFTSOIntegration");
  const ftsoIntegration = await FlareFTSOIntegration.deploy();
  await ftsoIntegration.deployed();
  console.log("✅ FTSO Integration deployed to:", ftsoIntegration.address);

  // Deploy FDC Integration Contract
  console.log("\n🔗 Deploying FDC Integration Contract...");
  const FlareFDCIntegration = await ethers.getContractFactory("FlareFDCIntegration");
  const fdcIntegration = await FlareFDCIntegration.deploy();
  await fdcIntegration.deployed();
  console.log("✅ FDC Integration deployed to:", fdcIntegration.address);

  // Deploy Main Sports Betting Contract
  console.log("\n⚽ Deploying Main Sports Betting Contract...");
  const FlareSportsBetting = await ethers.getContractFactory("FlareSportsBetting");
  const sportsBetting = await FlareSportsBetting.deploy(mockFLRToken.address);
  await sportsBetting.deployed();
  console.log("✅ Sports Betting Contract deployed to:", sportsBetting.address);

  // Set up integrations
  console.log("\n🔧 Setting up contract integrations...");
  
  // Set FTSO provider in sports betting contract
  const setFTSOTx = await sportsBetting.setFTSOProvider(ftsoIntegration.address);
  await setFTSOTx.wait();
  console.log("✅ FTSO provider set in sports betting contract");

  // Set FDC provider in sports betting contract
  const setFDCTx = await sportsBetting.setFDCProvider(fdcIntegration.address);
  await setFDCTx.wait();
  console.log("✅ FDC provider set in sports betting contract");

  // Add deployer as FTSO provider
  const addFTSOProviderTx = await ftsoIntegration.addFTSOProvider(deployer.address);
  await addFTSOProviderTx.wait();
  console.log("✅ Deployer added as FTSO provider");

  // Add deployer as FDC provider
  const addFDCProviderTx = await fdcIntegration.addFDCProvider(deployer.address, ["api-football.com", "sportradar.com"]);
  await addFDCProviderTx.wait();
  console.log("✅ Deployer added as FDC provider");

  // Mint some FLR tokens to deployer for testing
  const mintAmount = ethers.parseEther("10000"); // 10,000 FLR
  const mintTx = await mockFLRToken.mint(deployer.address, mintAmount);
  await mintTx.wait();
  console.log("✅ Minted", ethers.formatEther(mintAmount), "FLR tokens to deployer");

  console.log("\n🎉 Deployment completed successfully!");
  console.log("\n📋 Contract Addresses:");
  console.log("Mock FLR Token:", mockFLRToken.address);
  console.log("FTSO Integration:", ftsoIntegration.address);
  console.log("FDC Integration:", fdcIntegration.address);
  console.log("Sports Betting:", sportsBetting.address);
  
  console.log("\n🔑 Deployer Address:", deployer.address);
  console.log("💰 Deployer FLR Balance:", ethers.utils.formatEther(await mockFLRToken.balanceOf(deployer.address)), "FLR");
  
  console.log("\n📚 Next Steps:");
  console.log("1. Create matches using the sports betting contract");
  console.log("2. Update odds using the FTSO integration contract");
  console.log("3. Set match results using the FDC integration contract");
  console.log("4. Test betting functionality");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Deployment failed:", error);
    process.exit(1);
  });
