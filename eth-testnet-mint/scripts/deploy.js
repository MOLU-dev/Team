const hre = require("hardhat");
const { saveAddresses } = require("./addresses");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying with account:", deployer.address);

  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log("Account Sepolia ETH balance:", hre.ethers.formatEther(balance));

  // Cap set here — change MAX_SUPPLY_TOKENS to whatever ceiling you want.
  // Default gives 10,000,000 mintable AFTER the 1,000,000 minted at deploy,
  // so total cap is 11,000,000 per token.
  const MAX_SUPPLY_TOKENS = process.env.MAX_SUPPLY || "11000000";
  const maxSupply = hre.ethers.parseUnits(MAX_SUPPLY_TOKENS, 6); // all three tokens use 6 decimals

  const MockUSDC = await hre.ethers.getContractFactory("MockUSDC");
  const usdc = await MockUSDC.deploy(maxSupply);
  await usdc.waitForDeployment();
  console.log("MockUSDC deployed to:", await usdc.getAddress());

  const MockUSDT = await hre.ethers.getContractFactory("MockUSDT");
  const usdt = await MockUSDT.deploy(maxSupply);
  await usdt.waitForDeployment();
  console.log("MockUSDT deployed to:", await usdt.getAddress());

  const MockEURC = await hre.ethers.getContractFactory("MockEURC");
  const eurc = await MockEURC.deploy(maxSupply);
  await eurc.waitForDeployment();
  console.log("MockEURC deployed to:", await eurc.getAddress());

  const addresses = {
    usdc: await usdc.getAddress(),
    usdt: await usdt.getAddress(),
    eurc: await eurc.getAddress(),
  };
  saveAddresses(addresses);

  console.log("\nSaved to deployed-addresses.json — mint.js and transfer.js will pick these up automatically.");
  console.log(JSON.stringify(addresses, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
