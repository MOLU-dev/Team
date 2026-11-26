// Checks token balances (and native ETH) for an address.
//
// Usage:
//   yarn balance
//   ADDRESS=0xSomeoneElse yarn balance

const hre = require("hardhat");
const { loadAddresses } = require("./addresses");

const saved = loadAddresses();

const USDC_ADDRESS = process.env.USDC_ADDRESS || saved.usdc || "";
const USDT_ADDRESS = process.env.USDT_ADDRESS || saved.usdt || "";
const EURC_ADDRESS = process.env.EURC_ADDRESS || saved.eurc || "";

async function main() {
  const [signer] = await hre.ethers.getSigners();
  const address = process.env.ADDRESS || signer.address;

  if (!USDC_ADDRESS || !USDT_ADDRESS || !EURC_ADDRESS) {
    throw new Error("No addresses found. Run 'yarn deploy' first, or set USDC_ADDRESS/USDT_ADDRESS/EURC_ADDRESS env vars.");
  }

  const nativeBal = await hre.ethers.provider.getBalance(address);

  const usdc = await hre.ethers.getContractAt("MockUSDC", USDC_ADDRESS);
  const usdt = await hre.ethers.getContractAt("MockUSDT", USDT_ADDRESS);
  const eurc = await hre.ethers.getContractAt("MockEURC", EURC_ADDRESS);

  const usdcBal = await usdc.balanceOf(address);
  const usdtBal = await usdt.balanceOf(address);
  const eurcBal = await eurc.balanceOf(address);

  console.log(`Balances for ${address}:`);
  console.log(`  ETH (native): ${hre.ethers.formatEther(nativeBal)}`);
  console.log(`  USDC: ${hre.ethers.formatUnits(usdcBal, 6)}`);
  console.log(`  USDT: ${hre.ethers.formatUnits(usdtBal, 6)}`);
  console.log(`  EURC: ${hre.ethers.formatUnits(eurcBal, 6)}`);
}

main().catch((error) => {
  console.error(error.message || error);
  process.exitCode = 1;
});
