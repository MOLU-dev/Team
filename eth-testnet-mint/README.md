# Mock USDC/USDT/EURC for Ethereum Sepolia Testnet

Mintable ERC-20 mock stablecoins for testing on Ethereum Sepolia testnet (chain ID 11155111). All three use **6 decimals**, matching their real mainnet counterparts (EURC is modeled on the same structure as USDC).

## Setup

```bash
npm install
cp .env.example .env
```

Edit `.env`:
- `PRIVATE_KEY` — private key of a **testnet-only** wallet (never use a mainnet key here)
- Get Sepolia ETH for gas from a faucet, e.g. https://sepoliafaucet.com or https://www.alchemy.com/faucets/ethereum-sepolia

## Deploy

```bash
npm run compile
npm run deploy
```

Deploys `MockUSDC`, `MockUSDT`, and `MockEURC`, mints 1,000,000 of each to your deployer address, and **saves the addresses to `deployed-addresses.json`** in the project root. `mint.js` and `transfer.js` read from this file automatically.

## Mint more later

```bash
npm run mint
```

Defaults to minting **10,000,000 of each token** to your own address (cap is 11,000,000 per token — 1M from deploy + 10M headroom). Override amount/recipient with env vars:

```bash
MINT_TO=0xYourAddress MINT_AMOUNT=5000000 npm run mint
```

## Transfer existing balance to another address

```bash
TOKEN=usdc TO=0xRecipientAddress AMOUNT=1000 npm run transfer
TOKEN=usdt TO=0xRecipientAddress AMOUNT=500 npm run transfer
TOKEN=eurc TO=0xRecipientAddress AMOUNT=250 npm run transfer
```

`TOKEN` must be `usdc`, `usdt`, or `eurc` (lowercase). Sent from whichever wallet's `PRIVATE_KEY` is in `.env`. Checks your balance first and fails clearly if insufficient.

## Setting the mint cap

Set via `MAX_SUPPLY` env var (whole tokens) before `npm run deploy`. Default 11,000,000 — 1,000,000 auto-minted at deploy + 10,000,000 mintable afterward, matching `mint.js`'s default. Change later via `setMaxSupply(newCap)` (owner-only, can't go below current supply):

```js
await usdc.setMaxSupply(hre.ethers.parseUnits("20000000", 6));
```

## Generating a key / sending native Sepolia ETH

- `genkey/` — generates a new secp256k1 private key + address: `cd genkey && go run main.go`
- `sendeth/` — sends native Sepolia ETH: `cd sendeth && PRIVATE_KEY=... TO_ADDRESS=... AMOUNT_ETH=0.05 go run main.go`

(These are chain-agnostic/network-specific twins of the BSC project's `genkey`/`sendbnb` — same key format, different default RPC and explorer links.)

## Notes

- `mint()` is public/unrestricted (anyone with the address can call it), bounded by `maxSupply`. Use `mintOwnerOnly()` instead if you want to restrict who can mint.
- `deployed-addresses.json` is overwritten on redeploy — back it up if you need an older deployment's addresses.
- Verify on Sepolia Etherscan (optional): `npx hardhat verify --network sepolia <CONTRACT_ADDRESS>`
- These have zero financial value and only exist on testnet.
