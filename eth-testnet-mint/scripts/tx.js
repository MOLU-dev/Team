// Checks progress / status of a transaction on Ethereum Sepolia testnet.
//
// Usage:
//   yarn tx 0xTransactionHash
//   TX=0xTransactionHash yarn tx

const hre = require("hardhat");

async function main() {
  const txHash = process.env.TX || process.argv[2];

  if (!txHash) {
    throw new Error("Provide a transaction hash: TX=0x... yarn tx or yarn tx 0x...");
  }

  console.log(`Checking transaction progress for: ${txHash}...`);

  const tx = await hre.ethers.provider.getTransaction(txHash);
  if (!tx) {
    console.log(`Transaction ${txHash} not found in mempool or block history yet.`);
    return;
  }

  const receipt = await hre.ethers.provider.getTransactionReceipt(txHash);
  const currentBlock = await hre.ethers.provider.getBlockNumber();

  console.log(`\nTransaction Details:`);
  console.log(`  Hash:          ${tx.hash}`);
  console.log(`  From:          ${tx.from}`);
  console.log(`  To:            ${tx.to || "Contract Creation"}`);
  console.log(`  Value:         ${hre.ethers.formatEther(tx.value)} ETH`);

  if (!receipt) {
    console.log(`  Status:        PENDING (In mempool, unconfirmed)`);
  } else {
    const confirmations = currentBlock - receipt.blockNumber + 1;
    const statusStr = receipt.status === 1 ? "SUCCESS (1)" : "FAILED (0)";
    console.log(`  Status:        ${statusStr}`);
    console.log(`  Block Number:  ${receipt.blockNumber}`);
    console.log(`  Confirmations: ${confirmations}`);
    console.log(`  Gas Used:      ${receipt.gasUsed.toString()}`);
  }

  console.log(`  Explorer Link: https://sepolia.etherscan.io/tx/${txHash}`);
}

main().catch((error) => {
  console.error(error.message || error);
  process.exitCode = 1;
});
