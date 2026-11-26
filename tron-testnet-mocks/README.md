# Mock USDT (TRC20) for Tron Testnet

A mintable TRC20 mock USDT for testing on Tron's Nile testnet (Shasta also supported). 6 decimals, matching real USDT.

TVM (Tron Virtual Machine) is EVM-compatible, so this uses a standard OpenZeppelin ERC20 contract compiled with TronBox — no Solidity changes needed versus the BSC/Ethereum versions, just different deploy tooling (TronBox instead of Hardhat) since Tron isn't part of the Ethereum JSON-RPC ecosystem.

## Setup

```bash
yarn install
cp .env.example .env
```

Edit `.env`:
- `PRIVATE_KEY` — hex-format private key of a **testnet-only** wallet. Tron uses the same secp256k1 key format as Ethereum, so the `genkey` utility from the other projects works here too — the resulting key works for both, though the *address format* differs (Tron addresses are base58, start with `T`; that's derived automatically by TronWeb from the same underlying key).
- Get testnet TRX from the Nile faucet: https://nileex.io/join/getJoinPage (or Shasta: https://shasta.tronex.io)

## Deploy

```bash
yarn compile
yarn deploy
```

Deploys `MockUSDT`, mints 1,000,000 to your deployer address, and saves the address to `deployed-addresses.json`.

## Mint more later

```bash
yarn mint
```

Defaults to minting 10,000,000 more to your own address (cap is 11,000,000 total). Override:
```bash
MINT_TO=TRecipientAddress MINT_AMOUNT=5000000 yarn mint
```

## Transfer existing balance

```bash
TO=TRecipientAddress AMOUNT=1000 yarn transfer
```

## Check balance (including native TRX)

```bash
yarn balance
ADDRESS=TSomeoneElse yarn balance
```

## Notes

- Tron addresses look different from Ethereum/BSC ones — base58-encoded, starting with `T` (e.g. `TG3XXyExBkPp9nzdajDZsozEu4BkaSJozs`), not `0x...` hex.
- Tron uses "Energy" and "Bandwidth" instead of gas — `feeLimit` in `tronbox.js` caps how much TRX a transaction can burn if you run out of free Energy/Bandwidth.
- `mint()` is public/unrestricted (bounded by `maxSupply`); use `mintOwnerOnly()` to restrict.
- View the contract on Nile Tronscan: `https://nile.tronscan.org/#/contract/<address>`
