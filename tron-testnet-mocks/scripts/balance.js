// Usage:
//   yarn balance
//   ADDRESS=TSomeoneElse yarn balance

const { getClient, getUSDTAddress } = require("./client");

const DECIMALS = 6;

async function main() {
  const tronWeb = getClient();
  const usdtAddress = getUSDTAddress();
  if (!usdtAddress) {
    throw new Error("No USDT address found. Run 'yarn deploy' first, or set USDT_ADDRESS.");
  }

  const address = process.env.ADDRESS || tronWeb.defaultAddress.base58;

  const trxBalanceSun = await tronWeb.trx.getBalance(address);
  const trxBalance = trxBalanceSun / 1_000_000; // TRX has 6 decimals (sun -> TRX)

  const contract = await tronWeb.contract().at(usdtAddress);
  const usdtBalanceRaw = BigInt(await contract.balanceOf(address).call());
  const usdtBalance = Number(usdtBalanceRaw) / 10 ** DECIMALS;

  console.log(`Balances for ${address}:`);
  console.log(`  TRX (native): ${trxBalance}`);
  console.log(`  USDT: ${usdtBalance}`);
}

main().catch((error) => {
  console.error(error.message || error);
  process.exitCode = 1;
});
