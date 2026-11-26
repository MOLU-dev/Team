// Generates a new Solana keypair (ed25519 — different from Ethereum/Tron's
// secp256k1, so you cannot reuse an EVM/Tron private key here).
//
// Usage: node scripts/genkey.js
const { Keypair } = require("@solana/web3.js");
const bs58 = require("bs58");

const keypair = Keypair.generate();

console.log("Address (public key):", keypair.publicKey.toBase58());
console.log("Private Key (base58, put this in .env as PRIVATE_KEY):");
console.log(bs58.encode(keypair.secretKey));
