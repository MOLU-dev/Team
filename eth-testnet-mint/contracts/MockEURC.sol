// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/// @notice Mock EURC (Circle's euro stablecoin) for Ethereum Sepolia testnet development/testing only.
/// @dev Real EURC uses 6 decimals, same as USDC — it's modeled on the same structure.
contract MockEURC is ERC20, Ownable {
    uint256 public maxSupply;

    event MaxSupplyUpdated(uint256 oldCap, uint256 newCap);

    constructor(uint256 _maxSupply) ERC20("Mock Euro Coin", "EURC") Ownable(msg.sender) {
        maxSupply = _maxSupply; // pass in already scaled by decimals, e.g. 10_000_000 * 10**6
        _mint(msg.sender, 1_000_000 * 10 ** decimals());
    }

    function decimals() public pure override returns (uint8) {
        return 6; // matches real EURC
    }

    /// @notice Anyone can mint to any address, up to the cap. Testnet only.
    function mint(address to, uint256 amount) external {
        require(totalSupply() + amount <= maxSupply, "MockEURC: exceeds max supply");
        _mint(to, amount);
    }

    /// @notice Restricted mint, only callable by contract owner. Still respects the cap.
    function mintOwnerOnly(address to, uint256 amount) external onlyOwner {
        require(totalSupply() + amount <= maxSupply, "MockEURC: exceeds max supply");
        _mint(to, amount);
    }

    /// @notice Owner can raise or lower the cap (can't set below current supply).
    function setMaxSupply(uint256 newCap) external onlyOwner {
        require(newCap >= totalSupply(), "MockEURC: cap below current supply");
        emit MaxSupplyUpdated(maxSupply, newCap);
        maxSupply = newCap;
    }

    function burn(uint256 amount) external {
        _burn(msg.sender, amount);
    }
}
