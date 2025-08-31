# 🏈 Simple Football API Contract

**Super simple football match management - no complexity!**

## 🎯 What It Does

This contract does exactly what you asked for:
1. **Filter matches by date** ✅
2. **Store basic match info** ✅
3. **Easy to use** ✅

## 🚀 Quick Start

### 1. Deploy the Contract
```bash
npx hardhat run scripts/deploy-simple.js --network localhost
```

### 2. Add Matches
```javascript
// Add a match for a specific date
await contract.addMatch(
    1,                    // matchId
    "Manchester United",  // homeTeam
    "Liverpool",         // awayTeam
    1735689600,          // matchTime (timestamp)
    "Scheduled",         // status
    20241201             // date (YYYYMMDD format)
);
```

### 3. Filter by Date
```javascript
// Get all matches for December 1, 2024
const matchIds = await contract.getMatchesByDate(20241201);

// Get match count for that date
const count = await contract.getMatchCount(20241201);

// Check if date has matches
const hasMatches = await contract.hasMatches(20241201);
```

### 4. Get Match Details
```javascript
// Get full match information
const match = await contract.getMatch(1);
console.log(`${match.homeTeam} vs ${match.awayTeam}`);
```

## 📅 Date Format

Use **YYYYMMDD** format:
- `20241201` = December 1, 2024
- `20241225` = December 25, 2024
- `20250101` = January 1, 2025

## 🔐 Security

- **Owner**: Can add/remove authorized callers
- **Authorized callers**: Can add matches
- **Everyone**: Can read match data

## 📋 Contract Functions

### Admin Functions
- `addCaller(address)` - Add authorized caller
- `removeCaller(address)` - Remove authorized caller

### Match Management
- `addMatch(matchId, homeTeam, awayTeam, matchTime, status, date)` - Add new match
- `getMatch(matchId)` - Get match details
- `getMatchesByDate(date)` - Get all matches for a date
- `getMatchCount(date)` - Get number of matches for a date
- `hasMatches(date)` - Check if date has matches

## 🧪 Testing

Run the tests:
```bash
npx hardhat test test/SimpleFootballAPI.test.ts
```

Test interaction:
```bash
npx hardhat run scripts/interact-simple.js --network localhost
```

## 🌟 Why This is Better

| Feature | Complex Version | Simple Version |
|---------|----------------|----------------|
| **Lines of Code** | 300+ | 148 |
| **Functions** | 20+ | 8 |
| **Complexity** | High | Low |
| **Gas Cost** | High | Low |
| **Easy to Use** | ❌ | ✅ |

## 🚀 Next Steps

1. **Deploy to Flare Testnet** (Coston2)
2. **Connect your frontend** to the contract
3. **Add matches** from your RapidAPI data
4. **Filter matches** by date in your UI

## 💡 Example Frontend Usage

```javascript
// Get matches for today
const today = new Date();
const dateYYYYMMDD = parseInt(
  today.getFullYear().toString() + 
  (today.getMonth() + 1).toString().padStart(2, '0') + 
  today.getDate().toString().padStart(2, '0')
);

const matchIds = await contract.getMatchesByDate(dateYYYYMMDD);
const matches = [];

for (const id of matchIds) {
  const match = await contract.getMatch(id);
  matches.push(match);
}

// Display matches
matches.forEach(match => {
  console.log(`${match.homeTeam} vs ${match.awayTeam}`);
});
```

## 🔗 Contract Address

- **Local**: `0x5FbDB2315678afecb367f032d93F642f64180aa3`
- **Testnet**: Deploy with `--network coston2`
- **Mainnet**: Deploy with `--network flare`

---

**That's it! Simple, clean, and does exactly what you need.** 🎯
