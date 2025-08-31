import "@nomicfoundation/hardhat-toolbox";
import "@nomicfoundation/hardhat-verify";
import "dotenv/config";
import type { HardhatUserConfig } from "hardhat/config";

const config: HardhatUserConfig = {
  solidity: {
    version: "0.8.28",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,
      },
    },
  },
  networks: {
    flareMainnet: {
      url: "https://flare-api.flare.network/ext/C/rpc",
      chainId: 14,
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
    },
    flareTestnet: {
      url: "https://coston2-api.flare.network/ext/C/rpc",
      chainId: 114,
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
    },
    hardhat: {
      chainId: 31337,
    },
  },
  etherscan: {
    apiKey: {
      flareMainnet: process.env.FLARESCAN_API_KEY || "",
      flareTestnet: process.env.FLARESCAN_API_KEY || "",
    },
    customChains: [
      {
        network: "flareMainnet",
        chainId: 14,
        urls: {
          apiURL: "https://api.flarescan.com/api",
          browserURL: "https://flarescan.com",
        },
      },
      {
        network: "flareTestnet",
        chainId: 114,
        urls: {
          apiURL: "https://api.coston2.testnet.flarescan.com/api",
          browserURL: "https://coston2.testnet.flarescan.com",
        },
      },
    ],
  },
};

export default config;
