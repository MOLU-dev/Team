const { buildModule } = require("@nomicfoundation/hardhat-ignition/modules");

// 100 million tokens cap (6 decimals)
const DEFAULT_CAP = 100_000_000_000_000n;

module.exports = buildModule("MockTokensModule", (m) => {
  // Define parameters (optional, allows overriding at deployment time)
  const cap = m.getParameter("maxSupply", DEFAULT_CAP);

  const usdc = m.contract("MockUSDC", [cap]);
  const usdt = m.contract("MockUSDT", [cap]);
  const eurc = m.contract("MockEURC", [cap]);

  return { usdc, usdt, eurc };
});
