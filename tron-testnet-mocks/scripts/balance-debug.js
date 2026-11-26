// Usage:
//   yarn balance
//   ADDRESS=TSomeoneElse yarn balance

const { getClient, getUSDTAddress } = require("./client");

const DECIMALS = 6;

async function main() {
  try {
    const tronWeb = getClient();
    console.log("✓ TronWeb client created");

    const usdtAddress = getUSDTAddress();
    console.log("✓ USDT Address:", usdtAddress);

    if (!usdtAddress) {
      throw new Error(
        "No USDT address found. Run 'yarn deploy' first, or set USDT_ADDRESS.",
      );
    }

    const address = process.env.ADDRESS || tronWeb.defaultAddress.base58;
    console.log("✓ Address:", address);

    console.log("Getting TRX balance...");
    const trxBalanceSun = await tronWeb.trx.getBalance(address);
    const trxBalance = trxBalanceSun / 1_000_000; // TRX has 6 decimals (sun -> TRX)
    console.log("✓ TRX Balance (Sun):", trxBalanceSun);

    console.log("Getting USDT contract...");
    const contract = await tronWeb.contract().at(usdtAddress);
    console.log("✓ Contract obtained");

    console.log("Calling balanceOf...");
    const usdtBalanceRaw = BigInt(await contract.balanceOf(address).call());
    const usdtBalance = Number(usdtBalanceRaw) / 10 ** DECIMALS;
    console.log("✓ USDT Balance:", usdtBalance);

    console.log(`\nBalances for ${address}:`);
    console.log(`  TRX (native): ${trxBalance}`);
    console.log(`  USDT: ${usdtBalance}`);
  } catch (error) {
    console.error("Error:", error.message || error);
    console.error("Stack:", error.stack);
    process.exitCode = 1;
  }
}

main();
