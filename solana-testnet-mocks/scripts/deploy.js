// Creates three SPL token mints (USDC, USDT, EURC mocks) on Solana devnet,
// mints 1,000,000 of each to the payer, and saves mint addresses.
//
// Note: there's no "cap" enforced on-chain here the way the EVM contracts do —
// SPL Token's mint authority can mint any amount at any time by default.
// If you want a hard supply cap, you'd need a custom program (Anchor); this
// mirrors the simpler, standard SPL token flow most testing setups use.

const { createMint, getOrCreateAssociatedTokenAccount, mintTo } = require("@solana/spl-token");
const { getConnection, getPayer, saveAddresses } = require("./client");

const DECIMALS = 6; // USDC, USDT, and EURC all use 6 decimals
const INITIAL_MINT = 1_000_000;

async function deployToken(connection, payer, name, symbol) {
  const mint = await createMint(
    connection,
    payer,           // fee payer
    payer.publicKey,  // mint authority (can mint more later)
    payer.publicKey,  // freeze authority
    DECIMALS
  );

  const ata = await getOrCreateAssociatedTokenAccount(connection, payer, mint, payer.publicKey);

  await mintTo(
    connection,
    payer,
    mint,
    ata.address,
    payer,
    INITIAL_MINT * 10 ** DECIMALS
  );

  console.log(`${name} (${symbol}) mint: ${mint.toBase58()}`);
  return mint.toBase58();
}

async function main() {
  const connection = getConnection();
  const payer = getPayer();

  const balance = await connection.getBalance(payer.publicKey);
  console.log("Deployer:", payer.publicKey.toBase58());
  console.log("SOL balance:", balance / 1e9);
  if (balance === 0) {
    console.warn("Warning: 0 SOL balance. Airdrop first — see README.");
  }

  const usdc = await deployToken(connection, payer, "Mock USD Coin", "USDC");
  const usdt = await deployToken(connection, payer, "Mock Tether USD", "USDT");
  const eurc = await deployToken(connection, payer, "Mock Euro Coin", "EURC");

  const addresses = { usdc, usdt, eurc };
  saveAddresses(addresses);

  console.log("\nSaved to deployed-addresses.json — mint.js/transfer.js/balance.js will pick these up automatically.");
  console.log(JSON.stringify(addresses, null, 2));
}

main().catch((error) => {
  console.error(error.message || error);
  process.exitCode = 1;
});
