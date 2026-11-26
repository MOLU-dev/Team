// Usage:
//   TOKEN=usdc TO=SomeSolanaAddress AMOUNT=1000 yarn transfer

const { PublicKey } = require("@solana/web3.js");
const { getOrCreateAssociatedTokenAccount, transfer, getAccount } = require("@solana/spl-token");
const { getConnection, getPayer, loadAddresses, ensureRent, withRetry } = require("./client");

const DECIMALS = 6;

const TOKEN = (process.env.TOKEN || "usdt").toLowerCase();
const TO = process.env.TO || "";
const AMOUNT = process.env.AMOUNT || "";

async function main() {
  if (!["usdc", "usdt", "eurc"].includes(TOKEN)) {
    throw new Error(`Set TOKEN to one of: usdc, usdt, eurc (got "${TOKEN}")`);
  }
  if (!TO) throw new Error("Set TO to the recipient's Solana address");
  if (!AMOUNT) throw new Error("Set AMOUNT (human-readable, e.g. AMOUNT=1000)");

  const connection = getConnection();
  const payer = getPayer();
  const saved = loadAddresses();

  const mintAddress = process.env[`${TOKEN.toUpperCase()}_ADDRESS`] || saved[TOKEN];
  if (!mintAddress) {
    throw new Error(`No address found for ${TOKEN}. Run 'yarn deploy' first, or set ${TOKEN.toUpperCase()}_ADDRESS.`);
  }

  const mintPubkey = new PublicKey(mintAddress);
  const toPubkey = new PublicKey(TO);
  const amount = Number(AMOUNT) * 10 ** DECIMALS;

  // Pay rent for recipient address if it has no rent
  await ensureRent(connection, payer, toPubkey);

  const fromAta = await withRetry(() =>
    getOrCreateAssociatedTokenAccount(connection, payer, mintPubkey, payer.publicKey)
  );

  let toAtaAddress;
  const toAccountInfo = await withRetry(() => connection.getAccountInfo(toPubkey));
  const isOnCurve = PublicKey.isOnCurve(toPubkey.toBytes());

  if (toAccountInfo && toAccountInfo.owner.toBase58() === "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA") {
    // If toPubkey is already an initialized token account, verify its mint matches
    const tokenAccount = await withRetry(() => getAccount(connection, toPubkey));
    if (tokenAccount.mint.toBase58() !== mintPubkey.toBase58()) {
      throw new Error(
        `Cannot send ${TOKEN.toUpperCase()}: destination account belongs to mint ${tokenAccount.mint.toBase58()} (expected ${mintAddress})`
      );
    }
    toAtaAddress = toPubkey;
  } else if (!isOnCurve) {
    // toPubkey is an off-curve PDA (e.g. uninitialized ATA)
    throw new Error(
      `Recipient ${TO} is an off-curve PDA/ATA that is not initialized on-chain. ` +
      `To send to this recipient, provide their base Solana wallet address (on-curve) or initialize the ATA first.`
    );
  } else {
    // toPubkey is a standard on-curve wallet address -> derive and create ATA for this mint
    const toAta = await withRetry(() =>
      getOrCreateAssociatedTokenAccount(connection, payer, mintPubkey, toPubkey, false)
    );
    toAtaAddress = toAta.address;
  }

  const fromAccount = await withRetry(() => getAccount(connection, fromAta.address));
  if (fromAccount.amount < BigInt(amount)) {
    const have = Number(fromAccount.amount) / 10 ** DECIMALS;
    throw new Error(`Insufficient balance: you have ${have} ${TOKEN.toUpperCase()}, tried to send ${AMOUNT}`);
  }

  console.log(`Sending ${AMOUNT} ${TOKEN.toUpperCase()} from ${payer.publicKey.toBase58()} to ${toAtaAddress.toBase58()}...`);
  const sig = await withRetry(() => transfer(connection, payer, fromAta.address, toAtaAddress, payer, amount));

  console.log(`Done. Tx signature: ${sig}`);
  console.log(`Track it: https://explorer.solana.com/tx/${sig}?cluster=devnet`);
}

main().catch((error) => {
  console.error(error.message || error);
  process.exitCode = 1;
});
