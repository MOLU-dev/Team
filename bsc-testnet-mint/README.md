# Mock USDT/USDC/BUSD for BSC Testnet

Mintable BEP-20 mock stablecoins for testing on BSC testnet (chain ID 97). USDT and USDC use 6 decimals, BUSD uses 18 — matching their real mainnet counterparts.

## Setup

```bash
npm install
cp .env.example .env
```

Edit `.env`:
- `PRIVATE_KEY` — private key of a **testnet-only** wallet (never use a mainnet key here)
- Get tBNB for gas from the faucet: https://testnet.bnbchain.org/faucet-smart

## Deploy

```bash
npm run compile
npm run deploy
```

This deploys `MockUSDT`, `MockUSDC`, and `MockBUSD`, mints 1,000,000 of each to your deployer address, and **saves the addresses to `deployed-addresses.json`** in the project root. `mint.js` and `transfer.js` read from this file automatically — no need to copy addresses into `.env` unless you want to override them or point at a different deployment.

## Mint more later

```bash
npm run mint
```

Defaults to minting **10,000,000 of each token** (USDT, USDC, BUSD) to your own address, reading contract addresses from `deployed-addresses.json` automatically. Override amount/recipient with env vars:

```bash
MINT_TO=0xYourAddress MINT_AMOUNT=5000000 npm run mint
```

## Transfer existing balance to another address

Unlike minting, this moves tokens *out of the signer's own balance* — it doesn't create new supply. The wallet in your `PRIVATE_KEY` needs to already hold enough of the token.

```bash
TOKEN=usdt TO=0xRecipientAddress AMOUNT=1000 npm run transfer
TOKEN=usdc TO=0xRecipientAddress AMOUNT=500 npm run transfer
TOKEN=busd TO=0xRecipientAddress AMOUNT=250 npm run transfer
```

`TOKEN` must be `usdt`, `usdc`, or `busd` (lowercase). Addresses come from `deployed-addresses.json` automatically (or override with `USDT_ADDRESS`/`USDC_ADDRESS`/`BUSD_ADDRESS`). The script checks your balance first and fails with a clear error if you don't hold enough, rather than letting the chain revert silently.

## Setting the mint cap

Both contracts take a `maxSupply` in their constructor — total supply (initial mint + all future mints) can never exceed it. Set it via the `MAX_SUPPLY` env var (in whole tokens) before running `npm run deploy`. Default is **11,000,000** — 1,000,000 minted automatically at deploy plus 10,000,000 headroom to mint afterward, so `npm run mint`'s default of 10,000,000 fits exactly. The deploy script scales this automatically per token's decimals (6 for USDT/USDC, 18 for BUSD).

To change the cap after deployment, call `setMaxSupply(newCap)` — only the deployer (owner) can call this, and it can't be set below the current total supply. `newCap` must be passed in base units, so scale by the token's own decimals (6 for USDT/USDC, 18 for BUSD):

```js
await usdt.setMaxSupply(hre.ethers.parseUnits("20000000", 6));
await busd.setMaxSupply(hre.ethers.parseUnits("20000000", 18));
```

## Generating a new key / sending native tBNB

- `genkey/` — standalone Go utility that generates a new secp256k1 private key + address (`cd genkey && go run main.go`)
- `sendbnb/` — standalone Go utility that sends native tBNB from one address to another (`cd sendbnb && PRIVATE_KEY=... TO_ADDRESS=... AMOUNT_BNB=0.05 go run main.go`)

## Notes

- `mint()` is public/unrestricted on both contracts (anyone with the address can call it), but it's still bounded by `maxSupply` — it'll revert once the cap is hit. If you also want to restrict *who* can mint, switch callers over to `mintOwnerOnly()` and remove the public `mint()` function before sharing the address with a team.
- `deployed-addresses.json` is written by `deploy.js` and read by `mint.js`/`transfer.js`. If you redeploy, it gets overwritten — back it up first if you need to keep pointing at an older deployment.
- Verify on BscScan testnet (optional, for readability when others inspect the contract):
  ```bash
  npx hardhat verify --network bscTestnet <CONTRACT_ADDRESS>
  ```
- To add these tokens in MetaMask: switch to BSC Testnet, "Import tokens," paste the contract address — symbol and decimals will auto-populate.
- These have zero financial value and only exist on testnet — don't wire them into any mainnet ledger logic by mistake.
