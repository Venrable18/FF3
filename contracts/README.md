# Flare Sports Betting System 🏈⚽

A decentralized sports betting platform built on Flare Network that integrates with Flare's native protocols (FTSO and FDC) to provide real-time odds and result verification.

## 🌟 Features

- **Decentralized Sports Betting**: Users can bet on sports outcomes using FLR tokens
- **FTSO Integration**: Real-time odds from Flare's Time Series Oracle
- **FDC Integration**: Result verification from external sports APIs
- **Automatic Payouts**: Smart contract automatically calculates and distributes winnings
- **Multi-API Support**: Supports multiple sports data providers
- **Secure & Transparent**: Built with OpenZeppelin security standards

## 🏗️ Architecture

The system consists of four main smart contracts:

### 1. FlareSportsBetting.sol
The main betting contract that handles:
- Match creation and management
- Bet placement and validation
- Payout calculations and distribution
- Integration with FTSO and FDC

### 2. FlareFTSOIntegration.sol
Integrates with Flare's FTSO to provide:
- Real-time sports odds
- Multiple FTSO provider support
- Odds validation and management

### 3. FlareFDCIntegration.sol
Integrates with Flare's FDC to provide:
- Sports result verification
- Multiple API source support
- Result validation and storage

### 4. MockFLRToken.sol
A test token that mimics the real FLR token for development and testing.

## 🔄 Workflow

```
1. User connects wallet → deposits FLR tokens
2. Smart contract fetches odds via FTSO
3. User places bet → funds are locked
4. After game → FDC verifies sports API result
5. Smart contract auto-pays winners
```

## 🚀 Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Hardhat
- MetaMask or compatible wallet

### Installation

1. Clone the repository
2. Install dependencies:
```bash
cd contracts
npm install
```

3. Create a `.env` file:
```env
PRIVATE_KEY=your_private_key_here
FLARESCAN_API_KEY=your_flarescan_api_key_here
```

4. Compile contracts:
```bash
npx hardhat compile
```

### Deployment

#### Local Development
```bash
npx hardhat node
npx hardhat run scripts/deploy.js --network localhost
```

#### Flare Testnet (Coston2)
```bash
npx hardhat run scripts/deploy.js --network flareTestnet
```

#### Flare Mainnet
```bash
npx hardhat run scripts/deploy.js --network flareMainnet
```

### Testing

Run the test suite:
```bash
npx hardhat test
```

## 📊 Contract Functions

### FlareSportsBetting Contract

#### User Functions
- `placeBet(matchId, prediction, amount)` - Place a bet on a match
- `claimWinnings(matchId)` - Claim winnings after match completion

#### Admin Functions
- `createMatch(teamA, teamB, startTime)` - Create a new match
- `setFTSOProvider(address)` - Set FTSO provider
- `setFDCProvider(address)` - Set FDC provider
- `pause()/unpause()` - Pause/unpause contract
- `updateBettingLimits(min, max)` - Update betting limits
- `updateHouseFee(percentage)` - Update house fee percentage

### FlareFTSOIntegration Contract

#### FTSO Provider Functions
- `updateOdds(matchId, homeWinOdds, awayWinOdds, drawOdds)` - Update match odds

#### Admin Functions
- `addFTSOProvider(address)` - Add new FTSO provider
- `removeFTSOProvider(address)` - Remove FTSO provider

### FlareFDCIntegration Contract

#### FDC Provider Functions
- `setMatchResult(matchId, homeScore, awayScore, apiSource, resultHash)` - Set match result

#### Admin Functions
- `addFDCProvider(address, apis)` - Add new FDC provider
- `removeFDCProvider(address)` - Remove FDC provider
- `addAPISource(apiSource)` - Add supported API source

## 🔗 Integration with Flare Protocols

### FTSO (Flare Time Series Oracle)
- Provides real-time sports odds
- Multiple provider support for redundancy
- Reputation-based provider management

### FDC (Flare Data Connector)
- Verifies sports results from external APIs
- Supports multiple API sources
- Hash-based result verification

## 🎯 Supported Sports APIs

The system currently supports:
- api-football.com
- sportradar.com
- the-odds-api.com
- sportsdata.io

## 💰 Betting and Payouts

### Betting Limits
- Minimum bet: 1 FLR
- Maximum bet: 1000 FLR
- House fee: 2.5% (configurable)

### Payout Calculation
```
Payout = (Odds × Bet Amount) - House Fee
```

### Example
- Bet: 10 FLR on 2.0x odds
- Gross payout: 20 FLR
- House fee: 0.5 FLR (2.5%)
- Net payout: 19.5 FLR

## 🛡️ Security Features

- **Reentrancy Protection**: Prevents reentrancy attacks
- **Access Control**: Only authorized providers can update data
- **Pausable**: Contract can be paused in emergencies
- **Input Validation**: Comprehensive input validation
- **OpenZeppelin**: Built with industry-standard security libraries

## 🔧 Configuration

### Network Configuration
The system supports:
- **Flare Mainnet**: Chain ID 14
- **Flare Testnet (Coston2)**: Chain ID 114
- **Local Development**: Chain ID 31337

### Contract Parameters
- **House Fee**: 2.5% (250 basis points)
- **Minimum Bet**: 1 FLR
- **Maximum Bet**: 1000 FLR
- **Odds Range**: 1.0x to 100.0x

## 📈 Monitoring and Analytics

### Events
The contracts emit events for:
- Match creation
- Bet placement
- Odds updates
- Result setting
- Payout distribution

### View Functions
- `getMatch(matchId)` - Get match information
- `getUserBet(matchId, user)` - Get user's bet
- `getContractStats()` - Get contract statistics
- `getMatchOdds(matchId)` - Get current odds
- `getMatchResult(matchId)` - Get match result

## 🚨 Emergency Procedures

### Pause Contract
```bash
npx hardhat run scripts/pause.js --network <network>
```

### Emergency Withdrawal
```bash
npx hardhat run scripts/emergency-withdraw.js --network <network>
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For technical support:
- Check the [Flare Developer Hub](https://dev.flare.network/)
- Join the [Flare Telegram channel](https://t.me/flarenetworks)
- Open an issue in this repository

## 🔮 Future Enhancements

- **Multi-sport Support**: Expand beyond football
- **Live Betting**: In-play betting functionality
- **Tournament Support**: Multi-match tournaments
- **Mobile App**: Native mobile application
- **Advanced Analytics**: Betting trends and statistics
- **Cross-chain Integration**: Support for other blockchains via bridges

## ⚠️ Disclaimer

This is experimental software. Use at your own risk. The contracts have not been audited and should not be used in production without proper security review.
