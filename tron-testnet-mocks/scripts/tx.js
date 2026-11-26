// Checks progress / status of a transaction on Tron Nile/Shasta testnet.
//
// Usage:
//   yarn tx <txHash>
//   TX=<txHash> yarn tx

const { getClient, NETWORK } = require("./client");

async function main() {
  const txHash = process.env.TX || process.argv[2];

  if (!txHash) {
    throw new Error("Provide a transaction hash: TX=... yarn tx or yarn tx <txHash>");
  }

  console.log(`Checking transaction progress for: ${txHash}...`);

  let tx;
  try {
    tx = await tronWeb.trx.getTransaction(txHash);
  } catch (err) {
    console.log(`Transaction ${txHash} not found on ${NETWORK} network.`);
    return;
  }
  
  if (!tx || !tx.txID) {
    console.log(`Transaction ${txHash} not found.`);
    return;
  }

  const info = await tronWeb.trx.getTransactionInfo(txHash);
  const latestBlock = await tronWeb.trx.getCurrentBlock();
  const latestBlockNum = latestBlock?.block_header?.raw_data?.number || 0;

  console.log(`\nTransaction Details:`);
  console.log(`  TxID:          ${tx.txID}`);

  if (info && info.blockNumber) {
    const confirmations = latestBlockNum > 0 ? (latestBlockNum - info.blockNumber + 1) : "N/A";
    const contractResult = info.receipt?.result || (info.result ? info.result : "SUCCESS");
    console.log(`  Status:        ${contractResult}`);
    console.log(`  Block Number:  ${info.blockNumber}`);
    console.log(`  Confirmations: ${confirmations}`);
    if (info.fee) console.log(`  Fee (sun):     ${info.fee}`);
    if (info.receipt?.energy_usage_total) console.log(`  Energy Used:   ${info.receipt.energy_usage_total}`);
  } else {
    console.log(`  Status:        PENDING / UNCONFIRMED`);
  }

  const explorerBase = NETWORK === "shasta" ? "shasta.tronscan.org" : "nile.tronscan.org";
  console.log(`  Explorer Link: https://${explorerBase}/#/transaction/${txHash}`);
}

main().catch((error) => {
  console.error(error.message || error);
  process.exitCode = 1;
});
