// Usage:
//   TO=SomeSolanaAddress yarn rent
//   ADDRESS=SomeSolanaAddress yarn rent
//   ADDRESS=SomeSolanaAddress RENT_AMOUNT=0.005 yarn rent

const { PublicKey } = require("@solana/web3.js");
const { getConnection, getPayer, ensureRent } = require("./client");

async function main() {
  const targetStr = process.env.TO || process.env.ADDRESS;
  if (!targetStr) {
    throw new Error("Specify target address via TO=Address or ADDRESS=Address");
  }

  const connection = getConnection();
  const payer = getPayer();
  const target = new PublicKey(targetStr);

  console.log(`Checking rent for ${target.toBase58()}...`);
  const initialBalance = await connection.getBalance(target);
  console.log(`Current balance: ${initialBalance} lamports (${(initialBalance / 1e9).toFixed(6)} SOL)`);

  await ensureRent(connection, payer, target);

  const finalBalance = await connection.getBalance(target);
  console.log(`Final balance: ${finalBalance} lamports (${(finalBalance / 1e9).toFixed(6)} SOL)`);
}

main().catch((error) => {
  console.error(error.message || error);
  process.exitCode = 1;
});
