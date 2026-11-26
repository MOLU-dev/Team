const Migrations = artifacts.require("Migrations");

module.exports = function (deployer) {
  // TronBox requires a Migrations contract for tracking deploy state,
  // same as Truffle. If you don't have contracts/Migrations.sol, TronBox's
  // `tronbox unbox` scaffolding normally provides one — see README if this
  // step fails on a fresh init.
  deployer.deploy(Migrations);
};
