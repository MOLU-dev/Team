const hre = require("hardhat");
const { loadAddresses } = require("./addresses");

const saved = loadAddresses();

// Env vars override the saved file if you want to point at different contracts.
const USDC_ADDRESS = process.env.USDC_ADDRESS || saved.usdc || "";
const USDT_ADDRESS = process.env.USDT_ADDRESS || saved.usdt || "";
const EURC_ADDRESS = process.env.EURC_ADDRESS || saved.eurc || "";

const MINT_TO = process.env.MINT_TO || ""; // defaults to your own address if left blank
const AMOUNT = process.env.MINT_AMOUNT || "10000000"; // human-readable amount, decimals handled below

async function main() {
  const [signer] = await hre.ethers.getSigners();
  const to = MINT_TO || signer.address;

  if (!USDC_ADDRESS || !USDT_ADDRESS || !EURC_ADDRESS) {
    throw new Error("No addresses found. Run 'npm run deploy' first, or set USDC_ADDRESS/USDT_ADDRESS/EURC_ADDRESS env vars.");
  }

  const usdc = await hre.ethers.getContractAt("MockUSDC", USDC_ADDRESS);
  const usdt = await hre.ethers.getContractAt("MockUSDT", USDT_ADDRESS);
  const eurc = await hre.ethers.getContractAt("MockEURC", EURC_ADDRESS);

  const amount = hre.ethers.parseUnits(AMOUNT, 6); // all three use 6 decimals

  const tx1 = await usdc.mint(to, amount);
  await tx1.wait();
  console.log(`Minted ${AMOUNT} USDC to ${to}`);

  const tx2 = await usdt.mint(to, amount);
  await tx2.wait();
  console.log(`Minted ${AMOUNT} USDT to ${to}`);

  const tx3 = await eurc.mint(to, amount);
  await tx3.wait();
  console.log(`Minted ${AMOUNT} EURC to ${to}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
