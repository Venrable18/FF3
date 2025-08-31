// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title MockFLRToken
 * @dev Mock FLR token for testing the sports betting system
 * @notice This is a test token that mimics the behavior of the real FLR token
 */
contract MockFLRToken is ERC20, Ownable {
    
    constructor() ERC20("Mock Flare Token", "FLR") Ownable(msg.sender) {
        // Mint initial supply to contract deployer
        _mint(msg.sender, 1000000 * 10**decimals()); // 1 million FLR
    }
    
    /**
     * @dev Mint tokens to a specific address (only owner)
     * @param to Address to mint tokens to
     * @param amount Amount of tokens to mint
     */
    function mint(address to, uint256 amount) external onlyOwner {
        _mint(to, amount);
    }
    
    /**
     * @dev Burn tokens from a specific address
     * @param amount Amount of tokens to burn
     */
    function burn(uint256 amount) external {
        _burn(msg.sender, amount);
    }
    
    /**
     * @dev Get token decimals
     * @return Number of decimals
     */
    function decimals() public pure override returns (uint8) {
        return 18;
    }
}
