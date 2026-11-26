const { buildModule } = require("@nomicfoundation/hardhat-ignition/modules");

// Caps
const CAP_6_DECIMALS = 100_000_000_000_000n; // 100 million (6 decimals)
const CAP_18_DECIMALS = 100_000_000_000_000_000_000_000_000n; // 100 million (18 decimals)

module.exports = buildModule("MockTokensModule", (m) => {
  const usdcCap = m.getParameter("maxSupplyUSDC", CAP_6_DECIMALS);
  const usdtCap = m.getParameter("maxSupplyUSDT", CAP_6_DECIMALS);
  const busdCap = m.getParameter("maxSupplyBUSD", CAP_18_DECIMALS);

  const usdc = m.contract("MockUSDC", [usdcCap]);
  const usdt = m.contract("MockUSDT", [usdtCap]);
  const busd = m.contract("MockBUSD", [busdCap]);

  return { usdc, usdt, busd };
});
