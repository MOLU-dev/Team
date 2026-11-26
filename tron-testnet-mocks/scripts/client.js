const { TronWeb } = require("tronweb");
const fs = require("fs");
const path = require("path");
require("dotenv").config();

const NETWORK = process.env.TRON_NETWORK || "nile"; // nile or shasta
const FULL_HOST =
  NETWORK === "shasta"
    ? "https://api.shasta.trongrid.io"
    : "https://api.nileex.io";

function getClient() {
  const privateKey = process.env.PRIVATE_KEY;
  if (!privateKey) {
    throw new Error("Set PRIVATE_KEY in .env");
  }
  return new TronWeb({ fullHost: FULL_HOST, privateKey });
}

function loadAddresses() {
  const file = path.join(__dirname, "..", "deployed-addresses.json");
  if (!fs.existsSync(file)) return {};
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

function getUSDTAddress() {
  const saved = loadAddresses();
  return process.env.USDT_ADDRESS || saved.usdt || "";
}

module.exports = { getClient, loadAddresses, getUSDTAddress, NETWORK, FULL_HOST };
