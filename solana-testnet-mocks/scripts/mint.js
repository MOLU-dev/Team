// Usage:
//   yarn mint
//   MINT_TO=SomeSolanaAddress MINT_AMOUNT=5000000 yarn mint

const { PublicKey } = require("@solana/web3.js");
const { getOrCreateAssociatedTokenAccount, mintTo, getAccount } = require("@solana/spl-token");
const { getConnection, getPayer, loadAddresses, ensureRent, withRetry } = require("./client");

const DECIMALS = 6;
const AMOUNT = Number(process.env.MINT_AMOUNT || "10000000");

async function mintOne(connection, payer, mintAddress, to, label) {
  const mintPubkey = new PublicKey(mintAddress);
  const isOnCurve = PublicKey.isOnCurve(to.toBytes());
  let ataAddress;
  try {
    const accountInfo = await withRetry(() => connection.getAccountInfo(to));
    if (accountInfo && accountInfo.owner.toBase58() === "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA") {
      const tokenAccount = await withRetry(() => getAccount(connection, to));
      if (tokenAccount.mint.toBase58() !== mintPubkey.toBase58()) {
        console.warn(`Skipping ${label}: recipient ${to.toBase58()} is a token account for a different mint (${tokenAccount.mint.toBase58()})`);
        return;
      }
      ataAddress = to;
    } else if (!isOnCurve) {
      console.warn(`Skipping ${label}: recipient ${to.toBase58()} is an uninitialized off-curve PDA/ATA.`);
      return;
    } else {
      const ata = await withRetry(() =>
        getOrCreateAssociatedTokenAccount(connection, payer, mintPubkey, to, false)
      );
      ataAddress = ata.address;
    }
  } catch (err) {
    console.warn(`Skipping ${label}: failed to resolve account (${err.message})`);
    return;
  }
  await withRetry(() => mintTo(connection, payer, mintPubkey, ataAddress, payer, AMOUNT * 10 ** DECIMALS));
  console.log(`Minted ${AMOUNT} ${label} to ${ataAddress.toBase58()}`);
}

async function main() {
  const connection = getConnection();
  const payer = getPayer();
  const saved = loadAddresses();

  const usdc = process.env.USDC_ADDRESS || saved.usdc;
  const usdt = process.env.USDT_ADDRESS || saved.usdt;
  const eurc = process.env.EURC_ADDRESS || saved.eurc;

  if (!usdc || !usdt || !eurc) {
    throw new Error("No mint addresses found. Run 'yarn deploy' first, or set USDC_ADDRESS/USDT_ADDRESS/EURC_ADDRESS.");
  }

  const to = process.env.MINT_TO ? new PublicKey(process.env.MINT_TO) : payer.publicKey;

  // Pay rent for recipient address if it has no rent
  await ensureRent(connection, payer, to);

  // Note: unlike the EVM projects, there's no on-chain cap here — every mint
  // call just adds more. Keep track of totals yourself if that matters for your tests.
  await mintOne(connection, payer, usdc, to, "USDC");
  await mintOne(connection, payer, usdt, to, "USDT");
  await mintOne(connection, payer, eurc, to, "EURC");
}

main().catch((error) => {
  console.error(error.message || error);
  process.exitCode = 1;
});
