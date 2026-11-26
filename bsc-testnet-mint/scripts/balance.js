// Checks token balances (and native tBNB) for an address.
//
// Usage:
//   yarn balance
//   ADDRESS=0xSomeoneElse yarn balance

const hre = require("hardhat");
const { loadAddresses } = require("./addresses");

const saved = loadAddresses();

const USDT_ADDRESS = process.env.USDT_ADDRESS || saved.usdt || "";
const USDC_ADDRESS = process.env.USDC_ADDRESS || saved.usdc || "";
const BUSD_ADDRESS = process.env.BUSD_ADDRESS || saved.busd || "";

async function main() {
  const [signer] = await hre.ethers.getSigners();
  const address = process.env.ADDRESS || signer.address;

  if (!USDT_ADDRESS || !USDC_ADDRESS || !BUSD_ADDRESS) {
    throw new Error("No addresses found. Run 'yarn deploy' first, or set USDT_ADDRESS/USDC_ADDRESS/BUSD_ADDRESS env vars.");
  }

  const nativeBal = await hre.ethers.provider.getBalance(address);

  const usdt = await hre.ethers.getContractAt("MockUSDT", USDT_ADDRESS);
  const usdc = await hre.ethers.getContractAt("MockUSDC", USDC_ADDRESS);
  const busd = await hre.ethers.getContractAt("MockBUSD", BUSD_ADDRESS);

  const usdtBal = await usdt.balanceOf(address);
  const usdcBal = await usdc.balanceOf(address);
  const busdBal = await busd.balanceOf(address);

  console.log(`Balances for ${address}:`);
  console.log(`  BNB (native): ${hre.ethers.formatEther(nativeBal)}`);
  console.log(`  USDT: ${hre.ethers.formatUnits(usdtBal, 6)}`);
  console.log(`  USDC: ${hre.ethers.formatUnits(usdcBal, 6)}`);
  console.log(`  BUSD: ${hre.ethers.formatUnits(busdBal, 18)}`);
}

main().catch((error) => {
  console.error(error.message || error);
  process.exitCode = 1;
});
