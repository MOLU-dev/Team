// Prints the Tron (base58) address derived from PRIVATE_KEY in .env.
// Use this address to fund your wallet from a faucet.
//
// Usage: yarn address

const { getClient } = require("./client");

function main() {
  const tronWeb = getClient();
  console.log("Your Tron address (fund this one):", tronWeb.defaultAddress.base58);
}

main();
