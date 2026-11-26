# Mock USDC/USDT/EURC (SPL Tokens) for Solana Devnet

Mintable SPL tokens for testing on Solana devnet. All three use 6 decimals, matching their real mainnet counterparts.

**This is architecturally different from the BSC/Ethereum/Tron projects.** Solana isn't EVM-compatible — there's no Solidity, no `ERC20`/`TRC20` contract you deploy yourself. Instead, tokens are created via Solana's built-in **SPL Token Program**, a single on-chain program shared by every token. "Deploying a token" here means creating a **mint account** that the shared program manages, not writing and deploying your own contract code.

Practical implications:
- **No custom mint cap.** Unlike the EVM mock contracts (which enforce `maxSupply` in their own code), the SPL Token Program lets the mint authority mint any amount at any time by default. If you need a hard on-chain cap, that requires a custom Anchor program — out of scope here, but let me know if you want that built out.
- **Keys are a different format.** Solana uses ed25519 keypairs, base58-encoded — not the secp256k1 hex keys from `genkey` in the other projects. You cannot reuse an Ethereum/BSC/Tron private key here.

## Setup

```bash
yarn install
cp .env.example .env
```

Generate a Solana keypair:
```bash
yarn genkey
```
Copy the printed private key into `.env` as `PRIVATE_KEY`.

Airdrop devnet SOL to that address (needed for account creation + transaction fees):
```bash
solana airdrop 2 <your address> --url devnet
```
(Requires the [Solana CLI](https://docs.solanalabs.com/cli/install) — or use https://faucet.solana.com in a browser if you'd rather not install it.)

## Deploy

```bash
yarn deploy
```
Creates three SPL token mints (USDC, USDT, EURC), mints 1,000,000 of each to your address, and saves the mint addresses to `deployed-addresses.json`.

## Mint more later

```bash
yarn mint
```
Defaults to minting 10,000,000 more of each token to your own address. Override:
```bash
MINT_TO=SomeAddress MINT_AMOUNT=5000000 yarn mint
```

## Transfer existing balance

```bash
TOKEN=usdc TO=SomeAddress AMOUNT=1000 yarn transfer
```
`TOKEN` must be `usdc`, `usdt`, or `eurc`.

## Pay rent for an address

If an address has no rent (0 SOL balance), you can pay rent for it explicitly:
```bash
TO=SomeAddress yarn rent
# or with custom rent amount in SOL:
TO=SomeAddress RENT_AMOUNT=0.005 yarn rent
```
Note: `yarn transfer` and `yarn mint` also automatically detect when the recipient address has no rent and pay rent for it before sending tokens.

## Check balance (including native SOL)

```bash
yarn balance
ADDRESS=SomeAddress yarn balance
```

## Notes

- Solana addresses are base58 strings (no `0x` prefix), typically 32-44 characters.
- Each address needs rent-exempt SOL balance and its own **associated token account (ATA)** per token before it can hold that token — the scripts pay rent and create ATAs automatically when needed.
- View mints/accounts on Solana Explorer: `https://explorer.solana.com/address/<address>?cluster=devnet`
- These have zero financial value and only exist on devnet.
