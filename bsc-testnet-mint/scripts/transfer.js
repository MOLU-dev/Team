// Transfers already-minted tokens from the signer's address to another address.
// This moves existing balance — it does NOT create new supply (use mint.js for that).
//
// Usage:
//   TOKEN=usdt TO=0xRecipient AMOUNT=1000 npm run transfer
//   TOKEN=busd TO=0xRecipient AMOUNT=500 npm run transfer
//
// TOKEN must be one of: usdt, usdc, busd
// The transfer is sent FROM the address whose PRIVATE_KEY is set in .env —
// that's whichever wallet is signing, not an address you can pick freely.

const hre = require("hardhat");
const { loadAddresses } = require("./addresses");

const saved = loadAddresses();

const TOKEN = (process.env.TOKEN || "usdt").toLowerCase();
const TO = process.env.TO || "";
const AMOUNT = process.env.AMOUNT || "";

const CONTRACT_NAMES = { usdt: "MockUSDT", usdc: "MockUSDC", busd: "MockBUSD" };
const DECIMALS = { usdt: 6, usdc: 6, busd: 18 };

const ADDRESS_OVERRIDES = {
  usdt: process.env.USDT_ADDRESS || saved.usdt,
  usdc: process.env.USDC_ADDRESS || saved.usdc,
  busd: process.env.BUSD_ADDRESS || saved.busd,
};

async function main() {
  if (!TOKEN || !CONTRACT_NAMES[TOKEN]) {
    throw new Error(`Set TOKEN to one of: usdt, usdc, busd (got "${TOKEN}")`);
  }
  if (!TO) {
    throw new Error("Set TO to the recipient address");
  }
  if (!AMOUNT) {
    throw new Error("Set AMOUNT (human-readable, e.g. AMOUNT=1000)");
  }

  const tokenAddress = ADDRESS_OVERRIDES[TOKEN];
  if (!tokenAddress) {
    throw new Error(`No address found for ${TOKEN}. Run 'npm run deploy' first, or set ${TOKEN.toUpperCase()}_ADDRESS.`);
  }

  const [signer] = await hre.ethers.getSigners();
  const contract = await hre.ethers.getContractAt(CONTRACT_NAMES[TOKEN], tokenAddress);

  const decimals = DECIMALS[TOKEN];
  const amount = hre.ethers.parseUnits(AMOUNT, decimals);

  const balance = await contract.balanceOf(signer.address);
  if (balance < amount) {
    const have = hre.ethers.formatUnits(balance, decimals);
    throw new Error(`Insufficient balance: signer ${signer.address} has ${have} ${TOKEN.toUpperCase()}, tried to send ${AMOUNT}`);
  }

  console.log(`Sending ${AMOUNT} ${TOKEN.toUpperCase()} from ${signer.address} to ${TO}...`);
  const tx = await contract.transfer(TO, amount);
  const receipt = await tx.wait();

  console.log(`Done. Tx hash: ${receipt.hash}`);
  console.log(`Track it: https://testnet.bscscan.com/tx/${receipt.hash}`);
}

main().catch((error) => {
  console.error(error.message || error);
  process.exitCode = 1;
});
