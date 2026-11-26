const fs = require("fs");
const path = require("path");
const MockUSDT = artifacts.require("MockUSDT");

module.exports = async function (deployer) {
  const MAX_SUPPLY_TOKENS = process.env.MAX_SUPPLY || "11000000";
  const decimals = 6;
  // TronBox migrations run in plain Node context (no ethers/BigNumber helper
  // available by default), so scale manually with BigInt.
  const maxSupply = BigInt(MAX_SUPPLY_TOKENS) * 10n ** BigInt(decimals);

  await deployer.deploy(MockUSDT, maxSupply.toString());
  const instance = await MockUSDT.deployed();

  // TronBox sometimes exposes the raw hex address (starts with "41...")
  // instead of the base58 one (starts with "T...") — convert explicitly,
  // but only if it isn't already base58.
  const base58Address = instance.address.startsWith("T")
    ? instance.address
    : tronWeb.address.fromHex(instance.address);

  const addressesFile = path.join(__dirname, "..", "deployed-addresses.json");
  fs.writeFileSync(
    addressesFile,
    JSON.stringify({ usdt: base58Address }, null, 2)
  );

  console.log("MockUSDT deployed to:", base58Address);
  console.log("Saved to deployed-addresses.json");
};
