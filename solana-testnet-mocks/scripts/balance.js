// Usage:
//   yarn balance
//   ADDRESS=SomeSolanaAddress yarn balance

const { PublicKey } = require("@solana/web3.js");
const { getAssociatedTokenAddress, getAccount } = require("@solana/spl-token");
const { getConnection, getPayer, loadAddresses } = require("./client");

const DECIMALS = 6;

async function tokenBalance(connection, mintAddress, owner) {
  try {
    const mintPubkey = new PublicKey(mintAddress);
    const ata = await getAssociatedTokenAddress(mintPubkey, owner);
    const account = await getAccount(connection, ata);
    return Number(account.amount) / 10 ** DECIMALS;
  } catch {
    return 0; // no token account yet = zero balance
  }
}

async function main() {
  const connection = getConnection();
  const payer = getPayer();
  const saved = loadAddresses();

  const address = process.env.ADDRESS ? new PublicKey(process.env.ADDRESS) : payer.publicKey;

  const usdc = process.env.USDC_ADDRESS || saved.usdc;
  const usdt = process.env.USDT_ADDRESS || saved.usdt;
  const eurc = process.env.EURC_ADDRESS || saved.eurc;

  if (!usdc || !usdt || !eurc) {
    throw new Error("No mint addresses found. Run 'yarn deploy' first, or set USDC_ADDRESS/USDT_ADDRESS/EURC_ADDRESS.");
  }

  const solBalance = await connection.getBalance(address);

  const usdcBal = await tokenBalance(connection, usdc, address);
  const usdtBal = await tokenBalance(connection, usdt, address);
  const eurcBal = await tokenBalance(connection, eurc, address);

  console.log(`Balances for ${address.toBase58()}:`);
  console.log(`  SOL (native): ${solBalance / 1e9}`);
  console.log(`  USDC: ${usdcBal}`);
  console.log(`  USDT: ${usdtBal}`);
  console.log(`  EURC: ${eurcBal}`);
}

main().catch((error) => {
  console.error(error.message || error);
  process.exitCode = 1;
});
