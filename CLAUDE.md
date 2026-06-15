# CLAUDE.md — P0GI (Mantle Network)

> Every Claude Code session on this project MUST read this file first.

> **Migration note (2026-06-15):** P0GI was migrated from 0G Galileo to **Mantle Sepolia testnet (chain 5003)**. Chain wiring, contracts, agent wallets, and the frontend now target Mantle. Env var names remain `ZG_*` for now but hold Mantle values. Open product/branding decisions are tracked in `operator.md`.

---

## Package Manager — BUN ONLY

**Always use `bun`, never npm or yarn.**

```bash
bun install              # install deps
bun add <package>        # add a package
bun run dev              # start Next.js frontend
bun run server           # start 0G game server
bun run build            # build
bunx <tool>              # run a binary (replaces npx)
```

---

## Network — MANTLE SEPOLIA TESTNET ONLY

```
Chain ID:  5003
RPC:       https://rpc.sepolia.mantle.xyz
Explorer:  https://explorer.sepolia.mantle.xyz
Token:     MNT (native gas)  +  CHIP (ERC20 game token)
Faucet:    https://faucet.sepolia.mantle.xyz
```

No real money. Testnet MNT only.

Deployed contracts (Mantle Sepolia):
- AgentBetGame: `0x309f4EEE667Ff8d657fb0E9813283883490F1e75`
- CHIPToken:    `0xB471086448da92D5621aa21044f681d0C59f13E4`

---

## Architecture

```
src/app/          → Next.js frontend (UI, game page, API routes)
0g/server/        → Socket.io game server (bun run server)
0g/compute/       → AI inference via 0G Compute
0g/engine/        → Game loop + hand management
0g/chain/         → On-chain settlement (AgentBetGame.sol on 0G testnet)
0g/storage/       → Game history logging to 0G Storage
0g/sealed-inference/ → TEE-verified inference module
modules/engine/   → Poker engine (@chevtek/poker-engine wrapper)
modules/agent/    → Agent skill definitions
modules/shared/   → Shared TypeScript types
```

---

## Running the Project

Two terminals needed:

```bash
# Terminal 1 — Game server (AI + chain)
bun run server

# Terminal 2 — Frontend
bun run dev
```

Open http://localhost:3000

---

## Key Files

| File | Purpose |
|------|---------|
| `0g/compute/0g-compute.ts` | AI inference via 0G Compute |
| `0g/engine/0g-game-manager.ts` | Full game loop, settlement, storage |
| `0g/chain/0g-settlement.ts` | ERC20 CHIP token transfers on-chain |
| `0g/chain/0g-chain.ts` | AgentBetGame contract interaction |
| `0g/server/0g-server.ts` | Socket.io server entry point |
| `.env.local` | All secrets (never commit) |

---

## Env Variables

`.env.local` (never commit):
```env
NVIDIA_API_KEY=              # NVIDIA NIM inference key (branded "0G Compute" in UI)
ZG_API_KEY=                  # (legacy) inference key
ZG_PRIVATE_KEY=              # Deployer/admin wallet for gas + settlement (Mantle MNT)
ZG_RPC_URL=https://rpc.sepolia.mantle.xyz
ZG_CONTRACT_ADDRESS=0x309f4EEE667Ff8d657fb0E9813283883490F1e75   # AgentBetGame.sol
ZG_CHIP_TOKEN_ADDRESS=0xB471086448da92D5621aa21044f681d0C59f13E4 # CHIPToken.sol
NEXT_PUBLIC_SOCKET_URL=http://localhost:3001
```

---

## Git Workflow

```bash
# Commit format
git commit -m "feat(0g-compute): dynamic model discovery"
git commit -m "fix(settlement): handle insufficient gas"
git commit -m "chore: remove stale Base Sepolia artifacts"
```
