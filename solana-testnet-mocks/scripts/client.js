const {
  Connection,
  Keypair,
  PublicKey,
  SystemProgram,
  Transaction,
  sendAndConfirmTransaction,
  clusterApiUrl,
} = require("@solana/web3.js");
const bs58 = require("bs58");
const fs = require("fs");
const path = require("path");
require("dotenv").config();

function getConnection() {
  const rpcUrl = process.env.SOLANA_RPC || clusterApiUrl("devnet");
  return new Connection(rpcUrl, "confirmed");
}

function getPayer() {
  const secret = process.env.PRIVATE_KEY;
  if (!secret) {
    throw new Error("Set PRIVATE_KEY in .env (base58-encoded secret key from genkey.js)");
  }
  const secretKey = bs58.decode(secret);
  return Keypair.fromSecretKey(secretKey);
}

function loadAddresses() {
  const file = path.join(__dirname, "..", "deployed-addresses.json");
  if (!fs.existsSync(file)) return {};
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

function saveAddresses(addresses) {
  const file = path.join(__dirname, "..", "deployed-addresses.json");
  fs.writeFileSync(file, JSON.stringify(addresses, null, 2));
}

async function withRetry(fn, maxRetries = 4, baseDelayMs = 1500) {
  let lastErr;
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      const isRateLimitOrFetch =
        err?.message?.includes("fetch failed") ||
        err?.message?.includes("429") ||
        err?.message?.includes("ECONNRESET") ||
        err?.message?.includes("ETIMEDOUT");

      if (attempt < maxRetries && isRateLimitOrFetch) {
        const delay = baseDelayMs * Math.pow(2, attempt - 1);
        console.warn(`[Solana RPC] Request failed (attempt ${attempt}/${maxRetries}): ${err.message}. Retrying in ${delay}ms...`);
        await new Promise((r) => setTimeout(r, delay));
      } else {
        throw err;
      }
    }
  }
  throw lastErr;
}

/**
 * Checks if the given address has enough SOL for rent exemption.
 * If not (or if balance is 0), transfers rent lamports from payer.
 */
async function ensureRent(connection, payer, targetAddress, customLamports) {
  const pubkey = typeof targetAddress === "string" ? new PublicKey(targetAddress) : targetAddress;
  const currentBalance = await withRetry(() => connection.getBalance(pubkey));

  const defaultRent = await withRetry(() => connection.getMinimumBalanceForRentExemption(0));
  const minRent =
    customLamports ||
    (process.env.RENT_AMOUNT ? Math.round(Number(process.env.RENT_AMOUNT) * 1e9) : defaultRent);

  if (currentBalance < minRent) {
    const lamportsToSend = minRent - currentBalance;
    console.log(
      `Address ${pubkey.toBase58()} has no rent (${currentBalance} lamports). Paying ${lamportsToSend} lamports (${(
        lamportsToSend / 1e9
      ).toFixed(6)} SOL) rent...`
    );
    const tx = new Transaction().add(
      SystemProgram.transfer({
        fromPubkey: payer.publicKey,
        toPubkey: pubkey,
        lamports: lamportsToSend,
      })
    );
    const sig = await withRetry(() => sendAndConfirmTransaction(connection, tx, [payer]));
    console.log(`Rent paid. Tx signature: ${sig}`);
    return sig;
  } else {
    console.log(
      `Address ${pubkey.toBase58()} already has rent (${currentBalance} lamports / ${(
        currentBalance / 1e9
      ).toFixed(6)} SOL).`
    );
    return null;
  }
}

module.exports = { getConnection, getPayer, loadAddresses, saveAddresses, ensureRent, withRetry };

