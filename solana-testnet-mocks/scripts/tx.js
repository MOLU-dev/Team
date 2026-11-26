// Checks progress / status of a transaction on Solana devnet.
//
// Usage:
//   yarn tx <txSignature>
//   TX=<txSignature> yarn tx

const { getConnection } = require("./client");

async function main() {
  const txSig = process.env.TX || process.argv[2];

  if (!txSig) {
    throw new Error("Provide a transaction signature: TX=... yarn tx or yarn tx <signature>");
  }

  console.log(`Checking transaction progress for: ${txSig}...`);

  let status;
  try {
    status = await connection.getSignatureStatus(txSig, { searchTransactionHistory: true });
  } catch (err) {
    console.log(`Transaction signature ${txSig} not found or invalid on devnet.`);
    return;
  }

  if (!status || !status.value) {
    console.log(`Transaction signature ${txSig} not found on devnet.`);
    return;
  }

  const val = status.value;
  const currentSlot = await connection.getSlot();
  const confirmations = val.slot ? (currentSlot - val.slot + 1) : "N/A";

  console.log(`\nTransaction Details:`);
  console.log(`  Signature:     ${txSig}`);
  console.log(`  Status:        ${val.err ? `FAILED (${JSON.stringify(val.err)})` : (val.confirmationStatus || "CONFIRMED")}`);
  console.log(`  Slot:          ${val.slot}`);
  console.log(`  Confirmations: ${confirmations}`);
  
  console.log(`  Explorer Link: https://explorer.solana.com/tx/${txSig}?cluster=devnet`);
}

main().catch((error) => {
  console.error(error.message || error);
  process.exitCode = 1;
});
