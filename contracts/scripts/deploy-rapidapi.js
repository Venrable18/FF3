const { ethers } = require("hardhat");

async function main() {
  console.log("🚀 Deploying Flare Sports Betting System with RapidAPI Integration...\n");

  // Get deployer account
  const [deployer] = await ethers.getSigners();
  console.log("📋 Deploying contracts with account:", deployer.address);
  console.log("💰 Account balance:", ethers.formatEther(await deployer.provider.getBalance(deployer.address)), "ETH\n");

  try {
    // 1. Deploy Mock FLR Token (for testing)
    console.log("1️⃣ Deploying Mock FLR Token...");
    const MockFLRToken = await ethers.getContractFactory("MockFLRToken");
    const mockFLRToken = await MockFLRToken.deploy();
    await mockFLRToken.waitForDeployment();
    const mockFLRTokenAddress = await mockFLRToken.getAddress();
    console.log("✅ Mock FLR Token deployed to:", mockFLRTokenAddress);

    // 2. Deploy FTSO Integration Contract
    console.log("\n2️⃣ Deploying FTSO Integration Contract...");
    const FlareFTSOIntegration = await ethers.getContractFactory("FlareFTSOIntegration");
    const ftsoIntegration = await FlareFTSOIntegration.deploy();
    await ftsoIntegration.waitForDeployment();
    const ftsoIntegrationAddress = await ftsoIntegration.getAddress();
    console.log("✅ FTSO Integration deployed to:", ftsoIntegrationAddress);

    // 3. Deploy Enhanced FDC Integration Contract
    console.log("\n3️⃣ Deploying Enhanced FDC Integration Contract...");
    const FlareFDCIntegration = await ethers.getContractFactory("FlareFDCIntegration");
    const fdcIntegration = await FlareFDCIntegration.deploy();
    await fdcIntegration.waitForDeployment();
    const fdcIntegrationAddress = await fdcIntegration.getAddress();
    console.log("✅ FDC Integration deployed to:", fdcIntegrationAddress);

    // 4. Deploy RapidAPI Integration Contract
    console.log("\n4️⃣ Deploying RapidAPI Integration Contract...");
    const RapidAPIIntegration = await ethers.getContractFactory("RapidAPIIntegration");
    const rapidAPIIntegration = await RapidAPIIntegration.deploy();
    await rapidAPIIntegration.waitForDeployment();
    const rapidAPIIntegrationAddress = await rapidAPIIntegration.getAddress();
    console.log("✅ RapidAPI Integration deployed to:", rapidAPIIntegrationAddress);

    // 5. Deploy Enhanced Sports Betting Contract
    console.log("\n5️⃣ Deploying Enhanced Sports Betting Contract...");
    const FlareSportsBetting = await ethers.getContractFactory("FlareSportsBetting");
    const sportsBetting = await FlareSportsBetting.deploy(mockFLRTokenAddress);
    await sportsBetting.waitForDeployment();
    const sportsBettingAddress = await sportsBetting.getAddress();
    console.log("✅ Sports Betting Contract deployed to:", sportsBettingAddress);

    // 6. Configure Contract Integrations
    console.log("\n6️⃣ Configuring Contract Integrations...");
    
    // Set FTSO and FDC providers in Sports Betting contract
    await sportsBetting.setFTSOProvider(ftsoIntegrationAddress);
    await sportsBetting.setFDCProvider(fdcIntegrationAddress);
    console.log("✅ FTSO and FDC providers configured");

    // Enable API integration in Sports Betting contract
    await sportsBetting.setAPIIntegration(true);
    console.log("✅ API integration enabled");

    // Add deployer as FTSO provider
    await ftsoIntegration.addFTSOProvider(deployer.address);
    console.log("✅ Deployer added as FTSO provider");

    // Add deployer as FDC provider
    await fdcIntegration.addFDCProvider(deployer.address, ["rapidapi-football-data"]);
    console.log("✅ Deployer added as FDC provider");

    // Add deployer as authorized caller in RapidAPI Integration
    await rapidAPIIntegration.addAuthorizedCaller(deployer.address);
    console.log("✅ Deployer added as authorized caller");

    // 7. Mint initial FLR tokens for testing
    console.log("\n7️⃣ Setting up initial token distribution...");
    const mintAmount = ethers.parseEther("10000"); // 10,000 FLR
    const mintTx = await mockFLRToken.mint(deployer.address, mintAmount);
    await mintTx.wait();
    console.log("✅ Minted", ethers.formatEther(mintAmount), "FLR tokens to deployer");

    // 8. Create a sample match for testing
    console.log("\n8️⃣ Creating sample match for testing...");
    const futureTime = Math.floor(Date.now() / 1000) + 3600; // 1 hour from now
    await sportsBetting.createMatch(
      "Manchester United",
      "Liverpool",
      futureTime,
      "Premier League",
      "2024/25"
    );
    console.log("✅ Sample match created: Manchester United vs Liverpool");

    // 9. Display deployment summary
    console.log("\n" + "=".repeat(60));
    console.log("🎉 DEPLOYMENT COMPLETED SUCCESSFULLY!");
    console.log("=".repeat(60));
    console.log("\n📋 Contract Addresses:");
    console.log("   Mock FLR Token:", mockFLRTokenAddress);
    console.log("   FTSO Integration:", ftsoIntegrationAddress);
    console.log("   FDC Integration:", fdcIntegrationAddress);
    console.log("   RapidAPI Integration:", rapidAPIIntegrationAddress);
    console.log("   Sports Betting:", sportsBettingAddress);
    
    console.log("\n🔗 Network Information:");
    const network = await ethers.provider.getNetwork();
    console.log("   Chain ID:", network.chainId);
    console.log("   Network:", network.name || "Unknown");
    
    console.log("\n💰 Deployer FLR Balance:", ethers.formatEther(await mockFLRToken.balanceOf(deployer.address)), "FLR");
    console.log("🏦 Contract FLR Balance:", ethers.formatEther(await mockFLRToken.balanceOf(sportsBettingAddress)), "FLR");
    
    console.log("\n🚀 Next Steps:");
    console.log("   1. Verify contracts on Flarescan");
    console.log("   2. Configure RapidAPI key in your frontend");
    console.log("   3. Test the betting functionality");
    console.log("   4. Integrate with RapidAPI Live Football Data");
    
    console.log("\n📚 API Integration Details:");
    console.log("   - Endpoint: https://rapidapi.com/Creativesdev/api/free-api-live-football-data");
    console.log("   - Date Filter: Use YYYYMMDD format");
    console.log("   - Supported Leagues: Premier League, La Liga, Bundesliga, etc.");
    
    console.log("\n" + "=".repeat(60));

  } catch (error) {
    console.error("❌ Deployment failed:", error);
    process.exit(1);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
