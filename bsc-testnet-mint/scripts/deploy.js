const hre = require("hardhat");
const { saveAddresses } = require("./addresses");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying with account:", deployer.address);

  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log("Account tBNB balance:", hre.ethers.formatEther(balance));

  // Cap set here — change MAX_SUPPLY_TOKENS to whatever ceiling you want.
  // Default gives 10,000,000 mintable AFTER the 1,000,000 minted at deploy,
  // so total cap is 11,000,000 per token.
  const MAX_SUPPLY_TOKENS = process.env.MAX_SUPPLY || "11000000";
  const maxSupply6 = hre.ethers.parseUnits(MAX_SUPPLY_TOKENS, 6);   // USDT/USDC
  const maxSupply18 = hre.ethers.parseUnits(MAX_SUPPLY_TOKENS, 18); // BUSD

  const MockUSDT = await hre.ethers.getContractFactory("MockUSDT");
  const usdt = await MockUSDT.deploy(maxSupply6);
  await usdt.waitForDeployment();
  console.log("MockUSDT deployed to:", await usdt.getAddress());
  console.log("MockUSDT max supply:", MAX_SUPPLY_TOKENS);

  const MockUSDC = await hre.ethers.getContractFactory("MockUSDC");
  const usdc = await MockUSDC.deploy(maxSupply6);
  await usdc.waitForDeployment();
  console.log("MockUSDC deployed to:", await usdc.getAddress());
  console.log("MockUSDC max supply:", MAX_SUPPLY_TOKENS);

  const MockBUSD = await hre.ethers.getContractFactory("MockBUSD");
  const busd = await MockBUSD.deploy(maxSupply18);
  await busd.waitForDeployment();
  console.log("MockBUSD deployed to:", await busd.getAddress());
  console.log("MockBUSD max supply:", MAX_SUPPLY_TOKENS);

  const addresses = {
    usdt: await usdt.getAddress(),
    usdc: await usdc.getAddress(),
    busd: await busd.getAddress(),
  };
  saveAddresses(addresses);

  console.log("\nSaved to deployed-addresses.json — mint.js and transfer.js will pick these up automatically.");
  console.log(JSON.stringify(addresses, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
