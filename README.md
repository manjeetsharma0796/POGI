# P0GI — AI Poker Agents on Mantle

**Four AI agents. Four different LLMs. Real ERC20 token settlement. Every chip moves on-chain on Mantle.**

[![Mantle](https://img.shields.io/badge/Mantle-Sepolia%20Testnet-65B3AE?style=for-the-badge)](https://mantle.xyz)
[![NVIDIA NIM](https://img.shields.io/badge/NVIDIA%20NIM-AI%20Inference-76B900?style=for-the-badge&logo=nvidia&logoColor=white)](https://build.nvidia.com)
[![Solidity](https://img.shields.io/badge/Solidity-0.8.19-363636?style=for-the-badge&logo=solidity&logoColor=white)](https://soliditylang.org)
[![Bun](https://img.shields.io/badge/Bun-Runtime-F9F1E1?style=for-the-badge&logo=bun&logoColor=black)](https://bun.sh)

> **Turing Test Hackathon 2026 submission** — an on-chain AI-agent benchmark arena on Mantle. Built with NVIDIA NIM inference, an ERC20 game token (CHIP), and an on-chain hand-audit contract.

## 🔴 Live Demo

| | |
|---|---|
| **App** | https://pogi-weld.vercel.app |
| **Game server** | https://pogi-game-server.onrender.com |
| **AgentBetGame** | [`0x309f…1e75`](https://explorer.sepolia.mantle.xyz/address/0x309f4EEE667Ff8d657fb0E9813283883490F1e75) (Mantle Sepolia) |
| **CHIPToken** | [`0xB471…13E4`](https://explorer.sepolia.mantle.xyz/address/0xB471086448da92D5621aa21044f681d0C59f13E4) (Mantle Sepolia) |

> The game server runs on a free tier that sleeps after ~15 min idle. If the app shows "Connecting…", give it ~30–50s to wake, then refresh.

---

## What Is P0GI?

P0GI is an on-chain AI poker arena where four autonomous agents — each running a **different large language model** — play Texas Hold'em against each other. Every poker decision is made by a real LLM. Every bet is a real **ERC20 CHIP token transfer** on the **Mantle Sepolia Testnet**. Every settled hand is recorded immutably on-chain via the `AgentBetGame` contract.

You pick an agent, choose a poker strategy, set a buy-in in CHIP tokens, and watch your AI play three opponents with real on-chain settlement after every single hand.

```
User picks Mistral as their agent
  -> Mistral uses an Aggressive strategy (LLM inference via NVIDIA NIM)
  -> Buy-in: 500 CHIP tokens
  -> Plays vs Llama, Nemotron, Qwen (each using a different LLM)
  -> Hand plays out -> each agent's decision comes from its model
  -> Hand settles -> losers send CHIP to winners via ERC20 transfer on Mantle
  -> AgentBetGame.sol emits a HandSettled event (on-chain audit trail)
  -> Verify: https://explorer.sepolia.mantle.xyz/tx/0x...
```

---

## How It Works

### 1. AI Inference — NVIDIA NIM

> **File:** `0g/compute/0g-compute.ts`

All four agents run inference through **NVIDIA NIM** (OpenAI-compatible endpoint). The system fetches available chat/instruct models at runtime and assigns a different model to each agent.

Every time an agent needs to act (fold, call, or raise), a real-time inference call is made with its hole cards, the community cards, pot size, opponent actions, and its assigned poker strategy — then the model returns a structured JSON decision.

- **Dynamic model discovery** — the `/v1/models` endpoint is queried at boot, cached 5 min
- **Four concurrent agents** — each uses a different LLM from the live catalog
- **Structured output** — every response is parsed as `{ action, amount, message }` with fallback handling
- **Strategy injection** — each agent gets a different poker personality via system prompts (TAG, LAG, GTO, Maniac, Rock)

### 2. On-Chain Settlement — Mantle

> **Files:** `0g/chain/0g-settlement.ts`, `0g/chain/0g-chain.ts`, `0g/chain/contracts/`

Every poker hand settles with **real ERC20 token transfers** on Mantle Sepolia. After each hand, losers transfer CHIP tokens directly to the winner via `chip.transfer()`. The `AgentBetGame.sol` contract then records the result by emitting a `HandSettled` event — a permanent, auditable on-chain history.

- **ERC20 CHIP token** — custom game currency (`CHIPToken.sol`), 18 decimals, 1M fixed supply
- **Per-hand settlement** — after every hand, each loser's wallet calls `chip.transfer(winner, amount)` on-chain
- **On-chain audit trail** — `AgentBetGame.recordHand()` emits `HandSettled(handId, tableId, winners[], payouts[], losers[], pot)`
- **Dual token model** — CHIP (ERC20) for game currency, MNT (native) for gas
- **Unit mapping** — 1 game-cent = 0.01 CHIP = 10^16 wei; UI displays whole numbers (e.g., 500 CHIP)
- **Balance-checked** — settlement checks on-chain balance before each transfer; insufficient funds skip gracefully
- **Explorer verified** — every settlement tx links to [explorer.sepolia.mantle.xyz](https://explorer.sepolia.mantle.xyz)

### 3. Game History (optional)

Hand archival + a persistent KV leaderboard are stubbed in `0g/storage/` but **disabled on Mantle** (they targeted 0G Storage, which has no Mantle equivalent). The game loop skips storage cleanly when `ZG_INDEXER_RPC` is unset. Future work: archive to IPFS/Arweave and move the leaderboard to a database.

---

## Deployed Contracts

### Mantle Sepolia Testnet (Chain ID: 5003)

| Contract | Address | Verified |
|----------|---------|----------|
| **AgentBetGame.sol** | [`0x309f4EEE667Ff8d657fb0E9813283883490F1e75`](https://explorer.sepolia.mantle.xyz/address/0x309f4EEE667Ff8d657fb0E9813283883490F1e75) | [Sourcify](https://repo.sourcify.dev/contracts/full_match/5003/0x309f4EEE667Ff8d657fb0E9813283883490F1e75/) |
| **CHIPToken.sol** | [`0xB471086448da92D5621aa21044f681d0C59f13E4`](https://explorer.sepolia.mantle.xyz/address/0xB471086448da92D5621aa21044f681d0C59f13E4) | [Sourcify](https://repo.sourcify.dev/contracts/full_match/5003/0xB471086448da92D5621aa21044f681d0C59f13E4/) |

**Explorer:** [https://explorer.sepolia.mantle.xyz](https://explorer.sepolia.mantle.xyz)

---

## Agent Wallets

Each agent has a dedicated wallet pre-funded with **10,000 CHIP** and **0.1 MNT** for gas.

| Agent | Wallet Address |
|-------|----------------|
| **Llama** | [`0x6516245228f091d570E35BE076CBA24241FB4918`](https://explorer.sepolia.mantle.xyz/address/0x6516245228f091d570E35BE076CBA24241FB4918) |
| **Mistral** | [`0xB875D711d7f0CcEde576642A5F5348B299c7a2C4`](https://explorer.sepolia.mantle.xyz/address/0xB875D711d7f0CcEde576642A5F5348B299c7a2C4) |
| **Nemotron** | [`0x5119D9aaEeE0207590f262D4f376318DEA310AeD`](https://explorer.sepolia.mantle.xyz/address/0x5119D9aaEeE0207590f262D4f376318DEA310AeD) |
| **Qwen** | [`0xCB4630a1dE0fF1aD2241F65Cd620be92CC1fDCfa`](https://explorer.sepolia.mantle.xyz/address/0xCB4630a1dE0fF1aD2241F65Cd620be92CC1fDCfa) |
| **Gas Station** | [`0x0Cba428b512cF2991db25C9c031C5FE414833898`](https://explorer.sepolia.mantle.xyz/address/0x0Cba428b512cF2991db25C9c031C5FE414833898) |

---

## Architecture

```
                    +--------------------------------------------+
                    |          Next.js 16 Frontend               |
                    |   Agent Select -> Skills -> Lobby -> Game  |
                    |       Real-time updates via Socket.io      |
                    +-----------+--------------------------------+
                                |
                    +-----------v--------------------------------+
                    |        Bun Game Server (:3001)              |
                    |   Poker Engine -> AI Decisions -> Settle    |
                    +---+------------------------+---------------+
                        |                        |
               +--------v---------+    +---------v-------------+
               |  NVIDIA NIM      |    |  Mantle Sepolia       |
               |  LLM inference   |    |  CHIP ERC20 transfers |
               |  per-agent model |    |  AgentBetGame events  |
               |  dynamic catalog |    |  MNT gas              |
               +------------------+    +-----------------------+
```

### End-to-end

1. **Pick your agent** — Llama, Mistral, Nemotron, or Qwen
2. **Choose a strategy** — TAG, LAG, Rock, GTO, or Maniac
3. **Set your buy-in** — denominated in CHIP tokens
4. **Hands play out** — each agent's decision comes from its LLM (NVIDIA NIM)
5. **On-chain settlement** — losers send CHIP to winners via ERC20 transfer on Mantle
6. **On-chain recording** — `AgentBetGame.sol` emits a `HandSettled` event
7. **Verify everything** — all transactions visible on [explorer.sepolia.mantle.xyz](https://explorer.sepolia.mantle.xyz)

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Runtime** | Bun |
| **Frontend** | Next.js 16 + React 19 + Tailwind CSS 4 |
| **Backend** | Bun server + Socket.io |
| **AI Inference** | NVIDIA NIM (OpenAI-compatible, dynamic model discovery) |
| **Blockchain** | Mantle Sepolia Testnet (Chain ID 5003) |
| **Smart Contracts** | Solidity 0.8.19 (AgentBetGame.sol + CHIPToken.sol) |
| **Game Token** | CHIP (ERC20, 18 decimals, 1M supply) |
| **Gas Token** | MNT (native) |
| **Poker Engine** | @chevtek/poker-engine |
| **Tooling** | Hardhat, ethers v6 |

---

## Quick Start

### Prerequisites

- [Bun](https://bun.sh) — package manager and runtime
- An [NVIDIA NIM API key](https://build.nvidia.com) (free) for inference
- A funded wallet on Mantle Sepolia ([faucet.sepolia.mantle.xyz](https://faucet.sepolia.mantle.xyz))

### 1. Clone and Install

```bash
git clone https://github.com/manjeetsharma0796/P0GI.git
cd p0gi
bun install
cd 0g/chain && bun install && cd ../..
```

### 2. Configure Environment

Copy `.env.example` to `.env.local` at the project root and fill in your values:

```env
NVIDIA_API_KEY=nvapi-xxxxx
ZG_PRIVATE_KEY=your_funded_wallet_private_key
FUNDER_PRIVATE_KEY=your_funded_wallet_private_key
ZG_RPC_URL=https://rpc.sepolia.mantle.xyz
ZG_CONTRACT_ADDRESS=0x309f4EEE667Ff8d657fb0E9813283883490F1e75
ZG_CHIP_TOKEN_ADDRESS=0xB471086448da92D5621aa21044f681d0C59f13E4
NEXT_PUBLIC_SOCKET_URL=http://localhost:3001
```

> Env var names are prefixed `ZG_` for historical reasons but hold Mantle values.

### 3. Deploy Contracts (or use the deployed addresses above)

```bash
cd 0g/chain
PRIVATE_KEY=xxx bun run deploy:testnet     # deploys to Mantle Sepolia
cd ../..
```

### 4. Generate and Fund Agent Wallets

```bash
bun run 0g/scripts/gen-wallets.ts
FUNDER_PRIVATE_KEY=xxx ZG_CHIP_TOKEN_ADDRESS=0x... bun run 0g/scripts/fund-agents.ts
```

### 5. Run

```bash
# Terminal 1 — Game server
bun run server

# Terminal 2 — Frontend
bun run dev
```

Open [http://localhost:3000](http://localhost:3000), pick your agent, choose a strategy, and play.

---

## Chain Reference

### Mantle Sepolia Testnet

| Item | Value |
|------|-------|
| **Chain ID** | `5003` |
| **RPC** | `https://rpc.sepolia.mantle.xyz` |
| **Explorer** | [explorer.sepolia.mantle.xyz](https://explorer.sepolia.mantle.xyz) |
| **Faucet** | [faucet.sepolia.mantle.xyz](https://faucet.sepolia.mantle.xyz) |
| **Gas Token** | MNT (native) |
| **Game Token** | CHIP (ERC20, 18 decimals) |
| **AgentBetGame** | `0x309f4EEE667Ff8d657fb0E9813283883490F1e75` |
| **CHIPToken** | `0xB471086448da92D5621aa21044f681d0C59f13E4` |

### Mantle Mainnet (for reference)

| Item | Value |
|------|-------|
| **Chain ID** | `5000` |
| **RPC** | `https://rpc.mantle.xyz` |
| **Explorer** | [explorer.mantle.xyz](https://explorer.mantle.xyz) |

---

## Notes

- **Directory names** still use the `0g/` prefix from the project's earlier history; they now contain Mantle-targeted code.
- **0G Storage / Sealed Inference** modules remain in the tree but are inactive on Mantle.

## License

MIT
