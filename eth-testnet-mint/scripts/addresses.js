const fs = require("fs");
const path = require("path");

const ADDRESSES_FILE = path.join(__dirname, "..", "deployed-addresses.json");

function saveAddresses(addresses) {
  fs.writeFileSync(ADDRESSES_FILE, JSON.stringify(addresses, null, 2));
}

function loadAddresses() {
  if (!fs.existsSync(ADDRESSES_FILE)) {
    return {};
  }
  return JSON.parse(fs.readFileSync(ADDRESSES_FILE, "utf8"));
}

module.exports = { saveAddresses, loadAddresses, ADDRESSES_FILE };
