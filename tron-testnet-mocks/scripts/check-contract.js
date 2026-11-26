const { getClient, getUSDTAddress } = require("./client");

async function main() {
  try {
    const tronWeb = getClient();
    const usdtAddress = getUSDTAddress();

    console.log("USDT Address:", usdtAddress);
    console.log("Address type:", typeof usdtAddress);
    console.log("Address length:", usdtAddress?.length);

    if (!usdtAddress) {
      console.log("ERROR: No USDT address found!");
      console.log("Set USDT_ADDRESS env or run 'yarn deploy'");
      return;
    }

    // Check if address is valid
    const isValidAddress = tronWeb.isAddress(usdtAddress);
    console.log("Is valid Tron address:", isValidAddress);

    // Try to get contract
    console.log("Attempting to get contract at", usdtAddress);
    const contract = await tronWeb.contract().at(usdtAddress);
    console.log("Contract obtained:", !!contract);
  } catch (error) {
    console.error("Error:", error.message);
    console.error("Full error:", error);
  }
}

main();
