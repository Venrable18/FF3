const { ethers } = require("hardhat");

async function main() {
  console.log("🎯 Flare Sports Betting System - Interaction Example\n");

  // Get signers
  const [owner, user1, user2, ftsoProvider, fdcProvider] = await ethers.getSigners();
  
  console.log("👥 Accounts:");
  console.log("Owner:", owner.address);
  console.log("User 1:", user1.address);
  console.log("User 2:", user2.address);
  console.log("FTSO Provider:", ftsoProvider.address);
  console.log("FDC Provider:", fdcProvider.address);

  // Deploy contracts (or get deployed contracts)
  console.log("\n🚀 Deploying contracts...");
  
  const MockFLRToken = await ethers.getContractFactory("MockFLRToken");
  const mockFLRToken = await MockFLRToken.deploy();
  await mockFLRToken.deployed();

  const FlareFTSOIntegration = await ethers.getContractFactory("FlareFTSOIntegration");
  const ftsoIntegration = await FlareFTSOIntegration.deploy();
  await ftsoIntegration.deployed();

  const FlareFDCIntegration = await ethers.getContractFactory("FlareFDCIntegration");
  const fdcIntegration = await FlareFDCIntegration.deploy();
  await fdcIntegration.deployed();

  const FlareSportsBetting = await ethers.getContractFactory("FlareSportsBetting");
  const sportsBetting = await FlareSportsBetting.deploy(mockFLRToken.address);
  await sportsBetting.deployed();

  console.log("✅ All contracts deployed successfully!");

  // Set up integrations
  console.log("\n🔧 Setting up integrations...");
  await sportsBetting.setFTSOProvider(ftsoIntegration.address);
  await sportsBetting.setFDCProvider(fdcIntegration.address);
  await ftsoIntegration.addFTSOProvider(ftsoProvider.address);
  await fdcIntegration.addFDCProvider(fdcProvider.address, ["api-football.com"]);

  // Mint tokens to users
  console.log("\n💰 Minting tokens to users...");
  const mintAmount = ethers.parseEther("1000");
  await mockFLRToken.mint(user1.address, mintAmount);
  await mockFLRToken.mint(user2.address, mintAmount);
  
  console.log(`✅ Minted ${ethers.formatEther(mintAmount)} FLR to User 1 and User 2`);

  // Approve tokens for betting
  console.log("\n✅ Approving tokens for betting...");
  await mockFLRToken.connect(user1).approve(sportsBetting.address, mintAmount);
  await mockFLRToken.connect(user2).approve(sportsBetting.address, mintAmount);

  // Create a match
  console.log("\n⚽ Creating a match...");
  const futureTime = Math.floor(Date.now() / 1000) + 3600; // 1 hour from now
  await sportsBetting.createMatch("Manchester United", "Liverpool", futureTime);
  const matchId = 1;
  
  console.log(`✅ Match created: Manchester United vs Liverpool (ID: ${matchId})`);

  // Set odds via FTSO
  console.log("\n📊 Setting odds via FTSO...");
  await ftsoIntegration.connect(ftsoProvider).updateOdds(
    matchId,
    200, // 2.0x odds for home win
    300, // 3.0x odds for away win
    400  // 4.0x odds for draw
  );
  
  console.log("✅ Odds set: Home Win (2.0x), Away Win (3.0x), Draw (4.0x)");

  // Users place bets
  console.log("\n🎲 Users placing bets...");
  const betAmount = ethers.parseEther("10");
  
  await sportsBetting.connect(user1).placeBet(matchId, 0, betAmount); // Bet on home win
  await sportsBetting.connect(user2).placeBet(matchId, 1, betAmount); // Bet on away win
  
  console.log(`✅ User 1 bet ${ethers.formatEther(betAmount)} FLR on Manchester United win`);
  console.log(`✅ User 2 bet ${ethers.formatEther(betAmount)} FLR on Liverpool win`);

  // Check contract statistics
  console.log("\n📈 Contract statistics:");
  const stats = await sportsBetting.getContractStats();
  console.log(`Total matches: ${stats[0]}`);
  console.log(`Total bets: ${stats[1]}`);
  console.log(`Total amount: ${ethers.utils.formatEther(stats[2])} FLR`);

  // Set match result via FDC
  console.log("\n🏁 Setting match result via FDC...");
  await fdcIntegration.connect(fdcProvider).setMatchResult(
    matchId,
    2, // Home score
    1, // Away score
    "api-football.com",
    ethers.utils.keccak256(ethers.utils.toUtf8Bytes("result"))
  );
  
  console.log("✅ Match result set: Manchester United 2 - 1 Liverpool (Home Win)");

  // Users claim winnings
  console.log("\n💸 Users claiming winnings...");
  
  // User 1 should win (bet on home win)
  const user1BalanceBefore = await mockFLRToken.balanceOf(user1.address);
  await sportsBetting.connect(user1).claimWinnings(matchId);
  const user1BalanceAfter = await mockFLRToken.balanceOf(user1.address);
  const user1Winnings = user1BalanceAfter.sub(user1BalanceBefore);
  
  console.log(`✅ User 1 claimed ${ethers.utils.formatEther(user1Winnings)} FLR winnings`);

  // User 2 should lose (bet on away win)
  const user2BalanceBefore = await mockFLRToken.balanceOf(user2.address);
  await sportsBetting.connect(user2).claimWinnings(matchId);
  const user2BalanceAfter = await mockFLRToken.balanceOf(user2.address);
  const user2Winnings = user2BalanceAfter.sub(user2BalanceBefore);
  
  console.log(`✅ User 2 claimed ${ethers.utils.formatEther(user2Winnings)} FLR winnings (lost bet)`);

  // Final balances
  console.log("\n💰 Final balances:");
  console.log(`User 1: ${ethers.utils.formatEther(await mockFLRToken.balanceOf(user1.address))} FLR`);
  console.log(`User 2: ${ethers.utils.formatEther(await mockFLRToken.balanceOf(user2.address))} FLR`);
  console.log(`Contract: ${ethers.utils.formatEther(await mockFLRToken.balanceOf(sportsBetting.address))} FLR`);

  console.log("\n🎉 Example completed successfully!");
  console.log("\n📋 Summary:");
  console.log("- Match: Manchester United vs Liverpool");
  console.log("- User 1 bet on home win and won");
  console.log("- User 2 bet on away win and lost");
  console.log("- Payout calculated as: (odds × bet amount) - house fee");
  console.log("- All transactions executed on Flare Network");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Example failed:", error);
    process.exit(1);
  });
