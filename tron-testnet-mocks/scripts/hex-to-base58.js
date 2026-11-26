// Converts a Tron hex address (starts with "41...") to base58 (starts with "T...").
// Use this if you already deployed and got the hex format instead of base58.
//
// Usage: HEX_ADDRESS=41abc123... node scripts/hex-to-base58.js

const { getClient } = require("./client");

const HEX_ADDRESS = process.env.HEX_ADDRESS || "";

function main() {
  if (!HEX_ADDRESS) {
    throw new Error("Set HEX_ADDRESS to the hex-format address you got back (starts with 41...)");
  }
  const tronWeb = getClient();
  const base58 = tronWeb.address.fromHex(HEX_ADDRESS);
  console.log("Base58 address:", base58);
}

main();