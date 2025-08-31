module.exports = {
  // Network Configurations
  networks: {
    // Flare Mainnet
    flare: {
      chainId: 14,
      rpcUrl: "https://flare-api.flare.network/ext/C/rpc",
      explorer: "https://flareblock.io",
      name: "Flare Mainnet"
    },
    
    // Flare Coston2 Testnet
    coston2: {
      chainId: 114,
      rpcUrl: "https://coston2-api.flare.network/ext/C/rpc",
      explorer: "https://coston2-explorer.flare.network",
      name: "Flare Coston2 Testnet"
    },
    
    // Flare Coston Testnet
    coston: {
      chainId: 16,
      rpcUrl: "https://coston-api.flare.network/ext/C/rpc",
      explorer: "https://coston-explorer.flare.network",
      name: "Flare Coston Testnet"
    },
    
    // Local Hardhat Network
    localhost: {
      chainId: 31337,
      rpcUrl: "http://127.0.0.1:8545",
      explorer: "N/A",
      name: "Local Hardhat Network"
    }
  },
  
  // Contract Configuration
  contracts: {
    // Mock FLR Token (for testing)
    mockFLRToken: {
      name: "Mock Flare Token",
      symbol: "FLR",
      initialSupply: "1000000", // 1 million FLR
      decimals: 18
    },
    
    // Sports Betting Configuration
    sportsBetting: {
      minBetAmount: "1", // 1 FLR
      maxBetAmount: "1000", // 1000 FLR
      houseFeePercentage: 250, // 2.5%
      apiSyncInterval: 300 // 5 minutes
    },
    
    // Supported Leagues
    supportedLeagues: [
      "Premier League",
      "La Liga", 
      "Bundesliga",
      "Serie A",
      "Ligue 1",
      "Champions League",
      "Europa League",
      "World Cup",
      "European Championship",
      "Copa America"
    ]
  },
  
  // API Configuration
  api: {
    rapidAPI: {
      baseUrl: "https://api-football-v1.p.rapidapi.com/v3/",
      keyHeader: "X-RapidAPI-Key",
      endpoints: {
        matchesByDate: "/fixtures",
        matchDetails: "/fixtures",
        leagueStandings: "/standings",
        teamInfo: "/teams"
      },
      rateLimits: {
        free: "100 requests/month",
        basic: "1000 requests/month",
        pro: "10000 requests/month"
      }
    }
  },
  
  // Deployment Settings
  deployment: {
    // Gas settings
    gas: {
      limit: 30000000, // 30M gas limit
      price: "auto" // Auto gas price
    },
    
    // Verification settings
    verification: {
      enabled: true,
      apiKey: process.env.FLARESCAN_API_KEY || "",
      delay: 10000 // 10 seconds delay before verification
    },
    
    // Initial setup
    initialSetup: {
      mintTokens: true,
      createSampleMatch: true,
      enableAPI: true,
      setProviders: true
    }
  },
  
  // Security Settings
  security: {
    // Access control
    accessControl: {
      ownerOnly: [
        "setFTSOProvider",
        "setFDCProvider", 
        "setAPIIntegration",
        "setAPISyncInterval",
        "pause",
        "unpause",
        "withdrawFunds"
      ],
      authorizedProviders: [
        "updateOdds",
        "setMatchResult",
        "createMatchFromAPI",
        "updateMatchFromAPI"
      ]
    },
    
    // Emergency functions
    emergency: {
      pauseContract: true,
      withdrawFunds: true,
      invalidateResults: true
    }
  }
};
