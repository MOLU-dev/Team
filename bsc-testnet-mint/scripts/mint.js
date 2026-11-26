const hre = require("hardhat");
const { loadAddresses } = require("./addresses");

const saved = loadAddresses();

// Env vars override the saved file if you want to point at different contracts.
const USDT_ADDRESS = process.env.USDT_ADDRESS || saved.usdt || "";
const USDC_ADDRESS = process.env.USDC_ADDRESS || saved.usdc || "";
const BUSD_ADDRESS = process.env.BUSD_ADDRESS || saved.busd || "";
const MINT_TO = process.env.MINT_TO || ""; // defaults to your own address if left blank
const AMOUNT = process.env.MINT_AMOUNT || "10000000"; // human-readable amount, decimals handled below

async function main() {
  const [signer] = await hre.ethers.getSigners();
  const to = MINT_TO || signer.address;

  if (!USDT_ADDRESS || !USDC_ADDRESS || !BUSD_ADDRESS) {
    throw new Error("No addresses found. Run 'npm run deploy' first, or set USDT_ADDRESS/USDC_ADDRESS/BUSD_ADDRESS env vars.");
  }

  const usdt = await hre.ethers.getContractAt("MockUSDT", USDT_ADDRESS);
  const usdc = await hre.ethers.getContractAt("MockUSDC", USDC_ADDRESS);
  const busd = await hre.ethers.getContractAt("MockBUSD", BUSD_ADDRESS);

  const amount6 = hre.ethers.parseUnits(AMOUNT, 6);   // USDT/USDC
  const amount18 = hre.ethers.parseUnits(AMOUNT, 18); // BUSD

  const tx1 = await usdt.mint(to, amount6);
  await tx1.wait();
  console.log(`Minted ${AMOUNT} USDT to ${to}`);

  const tx2 = await usdc.mint(to, amount6);
  await tx2.wait();
  console.log(`Minted ${AMOUNT} USDC to ${to}`);

  const tx3 = await busd.mint(to, amount18);
  await tx3.wait();
  console.log(`Minted ${AMOUNT} BUSD to ${to}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

