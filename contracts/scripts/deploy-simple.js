const { ethers } = require("hardhat");

async function main() {
  console.log("🚀 Deploying Simple Football API Contract...\n");

  // Get deployer account
  const [deployer] = await ethers.getSigners();
  console.log("📋 Deploying with account:", deployer.address);
  console.log("💰 Balance:", ethers.formatEther(await deployer.provider.getBalance(deployer.address)), "ETH\n");

  try {
    // Deploy Simple Football API Contract
    console.log("1️⃣ Deploying Simple Football API Contract...");
    const SimpleFootballAPI = await ethers.getContractFactory("SimpleFootballAPI");
    const simpleAPI = await SimpleFootballAPI.deploy();
    await simpleAPI.waitForDeployment();
    const simpleAPIAddress = await simpleAPI.getAddress();
    console.log("✅ Simple Football API deployed to:", simpleAPIAddress);

    // Add deployer as authorized caller
    console.log("\n2️⃣ Setting up permissions...");
    await simpleAPI.addCaller(deployer.address);
    console.log("✅ Deployer added as authorized caller");

    // Add some sample matches for testing
    console.log("\n3️⃣ Adding sample matches...");
    
    // Today's date in YYYYMMDD format
    const today = new Date();
    const dateYYYYMMDD = parseInt(
      today.getFullYear().toString() + 
      (today.getMonth() + 1).toString().padStart(2, '0') + 
      today.getDate().toString().padStart(2, '0')
    );
    
    // Add sample matches
    await simpleAPI.addMatch(
      1, // matchId
      "Manchester United", // homeTeam
      "Liverpool", // awayTeam
      Math.floor(Date.now() / 1000) + 3600, // matchTime (1 hour from now)
      "Scheduled", // status
      dateYYYYMMDD // date
    );
    console.log("✅ Added: Manchester United vs Liverpool");

    await simpleAPI.addMatch(
      2, // matchId
      "Arsenal", // homeTeam
      "Chelsea", // awayTeam
      Math.floor(Date.now() / 1000) + 7200, // matchTime (2 hours from now)
      "Scheduled", // status
      dateYYYYMMDD // date
    );
    console.log("✅ Added: Arsenal vs Chelsea");

    // Test the date filtering
    console.log("\n4️⃣ Testing date filtering...");
    const matchCount = await simpleAPI.getMatchCount(dateYYYYMMDD);
    console.log("📅 Matches for today:", matchCount.toString());
    
    const matchIds = await simpleAPI.getMatchesByDate(dateYYYYMMDD);
    console.log("🆔 Match IDs:", matchIds.map(id => id.toString()));

    // Display deployment summary
    console.log("\n" + "=".repeat(50));
    console.log("🎉 SIMPLE DEPLOYMENT COMPLETED!");
    console.log("=".repeat(50));
    console.log("\n📋 Contract Address:", simpleAPIAddress);
    console.log("🔗 Network:", (await ethers.provider.getNetwork()).name || "Unknown");
    console.log("📅 Sample matches added for date:", dateYYYYMMDD);
    console.log("👤 Authorized caller:", deployer.address);
    
    console.log("\n🚀 How to use:");
    console.log("   1. Call addMatch() to add new matches");
    console.log("   2. Call getMatchesByDate(YYYYMMDD) to filter by date");
    console.log("   3. Call getMatch(matchId) to get match details");
    
    console.log("\n📅 Date format: YYYYMMDD (e.g., 20241201 for Dec 1, 2024)");
    console.log("=".repeat(50));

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
