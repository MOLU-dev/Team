#!/usr/bin/env node

require("dotenv").config();
const { TronWeb } = require("tronweb");

const NETWORK = process.env.TRON_NETWORK || "nile";
const FULL_HOST =
  NETWORK === "shasta"
    ? "https://api.shasta.trongrid.io"
    : "https://api.nileex.io";

console.log("Network:", NETWORK);
console.log("Host:", FULL_HOST);
console.log("Private Key exists:", !!process.env.PRIVATE_KEY);

try {
  const tronWeb = new TronWeb({
    fullHost: FULL_HOST,
    privateKey: process.env.PRIVATE_KEY,
  });
  console.log("TronWeb client created");
  console.log("Default address:", tronWeb.defaultAddress?.base58);

  // Try to get balance
  const address = tronWeb.defaultAddress.base58;
  console.log("Getting balance for:", address);

  tronWeb.trx
    .getBalance(address)
    .then((balance) => {
      console.log("TRX Balance (Sun):", balance);
    })
    .catch((err) => {
      console.error("Error getting balance:", err);
    });
} catch (e) {
  console.error("Error creating TronWeb:", e);
  process.exitCode = 1;
}
