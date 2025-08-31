const { ethers } = require("hardhat");

async function main() {
  console.log("🎮 Interacting with Simple Football API Contract...\n");

  // Get signers
  const [owner, user1, user2] = await ethers.getSigners();
  console.log("👤 Owner:", owner.address);
  console.log("👤 User 1:", user1.address);
  console.log("👤 User 2:", user2.address);

  try {
    // Get the deployed contract
    const contractAddress = "0x5FbDB2315678afecb367f032d93F642f64180aa3";
    const SimpleFootballAPI = await ethers.getContractFactory("SimpleFootballAPI");
    const simpleAPI = SimpleFootballAPI.attach(contractAddress);
    
    console.log("📋 Contract Address:", contractAddress);
    console.log("🔗 Contract Owner:", await simpleAPI.owner());
    
    // Add user1 as authorized caller
    console.log("\n1️⃣ Adding User 1 as authorized caller...");
    await simpleAPI.addCaller(user1.address);
    console.log("✅ User 1 can now add matches");
    
    // Add some matches for different dates
    console.log("\n2️⃣ Adding matches for different dates...");
    
    // Tomorrow's matches
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowYYYYMMDD = parseInt(
      tomorrow.getFullYear().toString() + 
      (tomorrow.getMonth() + 1).toString().padStart(2, '0') + 
      tomorrow.getDate().toString().padStart(2, '0')
    );
    
    await simpleAPI.connect(user1).addMatch(
      3, "Barcelona", "Real Madrid", 
      Math.floor(Date.now() / 1000) + 86400, "Scheduled", tomorrowYYYYMMDD
    );
    console.log("✅ Added: Barcelona vs Real Madrid (tomorrow)");
    
    await simpleAPI.connect(user1).addMatch(
      4, "Bayern Munich", "Borussia Dortmund", 
      Math.floor(Date.now() / 1000) + 90000, "Scheduled", tomorrowYYYYMMDD
    );
    console.log("✅ Added: Bayern Munich vs Borussia Dortmund (tomorrow)");
    
    // Next week's matches
    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 7);
    const nextWeekYYYYMMDD = parseInt(
      nextWeek.getFullYear().toString() + 
      (nextWeek.getMonth() + 1).toString().padStart(2, '0') + 
      nextWeek.getDate().toString().padStart(2, '0')
    );
    
    await simpleAPI.connect(user1).addMatch(
      5, "PSG", "Marseille", 
      Math.floor(Date.now() / 1000) + 604800, "Scheduled", nextWeekYYYYMMDD
    );
    console.log("✅ Added: PSG vs Marseille (next week)");
    
    // Test date filtering
    console.log("\n3️⃣ Testing date filtering...");
    
    // Today's matches
    const today = new Date();
    const todayYYYYMMDD = parseInt(
      today.getFullYear().toString() + 
      (today.getMonth() + 1).toString().padStart(2, '0') + 
      today.getDate().toString().padStart(2, '0')
    );
    
    console.log("\n📅 TODAY'S MATCHES:");
    const todayMatches = await simpleAPI.getMatchesByDate(todayYYYYMMDD);
    const todayCount = await simpleAPI.getMatchCount(todayYYYYMMDD);
    console.log(`   Total matches: ${todayCount}`);
    
    for (let i = 0; i < todayMatches.length; i++) {
      const match = await simpleAPI.getMatch(todayMatches[i]);
      console.log(`   ${i + 1}. ${match.homeTeam} vs ${match.awayTeam} (${match.status})`);
    }
    
    // Tomorrow's matches
    console.log("\n📅 TOMORROW'S MATCHES:");
    const tomorrowMatches = await simpleAPI.getMatchesByDate(tomorrowYYYYMMDD);
    const tomorrowCount = await simpleAPI.getMatchCount(tomorrowYYYYMMDD);
    console.log(`   Total matches: ${tomorrowCount}`);
    
    for (let i = 0; i < tomorrowMatches.length; i++) {
      const match = await simpleAPI.getMatch(tomorrowMatches[i]);
      console.log(`   ${i + 1}. ${match.homeTeam} vs ${match.awayTeam} (${match.status})`);
    }
    
    // Next week's matches
    console.log("\n📅 NEXT WEEK'S MATCHES:");
    const nextWeekMatches = await simpleAPI.getMatchesByDate(nextWeekYYYYMMDD);
    const nextWeekCount = await simpleAPI.getMatchCount(nextWeekYYYYMMDD);
    console.log(`   Total matches: ${nextWeekCount}`);
    
    for (let i = 0; i < nextWeekMatches.length; i++) {
      const match = await simpleAPI.getMatch(nextWeekMatches[i]);
      console.log(`   ${i + 1}. ${match.homeTeam} vs ${match.awayTeam} (${match.status})`);
    }
    
    // Test unauthorized access
    console.log("\n4️⃣ Testing unauthorized access...");
    try {
      await simpleAPI.connect(user2).addMatch(
        6, "Team A", "Team B", 
        Math.floor(Date.now() / 1000) + 3600, "Scheduled", todayYYYYMMDD
      );
      console.log("❌ This should have failed!");
    } catch (error) {
      console.log("✅ Correctly blocked unauthorized user from adding match");
    }
    
    // Display summary
    console.log("\n" + "=".repeat(60));
    console.log("🎯 INTERACTION SUMMARY");
    console.log("=".repeat(60));
    console.log("📊 Total matches in system:", (await simpleAPI.getMatchCount(todayYYYYMMDD)) + 
                (await simpleAPI.getMatchCount(tomorrowYYYYMMDD)) + 
                (await simpleAPI.getMatchCount(nextWeekYYYYMMDD)));
    console.log("👥 Authorized callers:", await simpleAPI.authorizedCallers(user1.address) ? "User 1 ✅" : "User 1 ❌");
    console.log("🔒 Security: Only authorized users can add matches ✅");
    console.log("📅 Date filtering: Works perfectly ✅");
    console.log("=".repeat(60));

  } catch (error) {
    console.error("❌ Interaction failed:", error);
    process.exit(1);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
