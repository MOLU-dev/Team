// Usage:
//   yarn mint
//   MINT_TO=TAddress MINT_AMOUNT=5000000 yarn mint

const { getClient, getUSDTAddress, NETWORK } = require("./client");

const MINT_TO = process.env.MINT_TO || "";
const AMOUNT = process.env.MINT_AMOUNT || "10000000";
const DECIMALS = 6;

async function main() {
  const tronWeb = getClient();
  const usdtAddress = getUSDTAddress();

  if (!usdtAddress) {
    throw new Error("No USDT address found. Run 'yarn deploy' first, or set USDT_ADDRESS.");
  }

  const to = MINT_TO || tronWeb.defaultAddress.base58;
  const amount = BigInt(AMOUNT) * 10n ** BigInt(DECIMALS);

  const contract = await tronWeb.contract().at(usdtAddress);
  const tx = await contract.mint(to, amount.toString()).send();

  const explorerBase = NETWORK === "shasta" ? "shasta.tronscan.org" : "nile.tronscan.org";
  console.log(`Minted ${AMOUNT} USDT to ${to}`);
  console.log(`Tx: ${tx}`);
  console.log(`Track it: https://${explorerBase}/#/transaction/${tx}`);
}

main().catch((error) => {
  console.error(error.message || error);
  process.exitCode = 1;
});
