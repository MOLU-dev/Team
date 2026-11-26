// Usage:
//   TO=TRecipientAddress AMOUNT=1000 yarn transfer

const { getClient, getUSDTAddress, NETWORK } = require("./client");

const TO = process.env.TO || "";
const AMOUNT = process.env.AMOUNT || "";
const DECIMALS = 6;

async function main() {
  if (!TO) throw new Error("Set TO to the recipient address");
  if (!AMOUNT) throw new Error("Set AMOUNT (human-readable, e.g. AMOUNT=1000)");

  const tronWeb = getClient();
  const usdtAddress = getUSDTAddress();
  if (!usdtAddress) {
    throw new Error("No USDT address found. Run 'yarn deploy' first, or set USDT_ADDRESS.");
  }

  const contract = await tronWeb.contract().at(usdtAddress);
  const from = tronWeb.defaultAddress.base58;
  const amount = BigInt(AMOUNT) * 10n ** BigInt(DECIMALS);

  const balance = BigInt(await contract.balanceOf(from).call());
  if (balance < amount) {
    const have = Number(balance) / 10 ** DECIMALS;
    throw new Error(`Insufficient balance: ${from} has ${have} USDT, tried to send ${AMOUNT}`);
  }

  console.log(`Sending ${AMOUNT} USDT from ${from} to ${TO}...`);
  const tx = await contract.transfer(TO, amount.toString()).send();

  const explorerBase = NETWORK === "shasta" ? "shasta.tronscan.org" : "nile.tronscan.org";
  console.log(`Done. Tx: ${tx}`);
  console.log(`Track it: https://${explorerBase}/#/transaction/${tx}`);
}

main().catch((error) => {
  console.error(error.message || error);
  process.exitCode = 1;
});
