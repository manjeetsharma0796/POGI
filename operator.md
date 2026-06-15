# operator.md — P0GI → Mantle migration

**Status: migration + full Mantle rebrand COMPLETE — verified end-to-end with a live game and real on-chain settlement.**
Generated 2026-06-15. Review the **Decisions needed** section — those are the items
still open for you. Items 1, 2, 4, and 6 (deploy) are now DONE.

### 🚀 Live deployment
- **Frontend (Vercel):** https://pogi-weld.vercel.app  — public Next.js app
- **Game server (Render):** https://pogi-game-server.onrender.com  — bun + socket.io
- **GitHub:** https://github.com/manjeetsharma0796/POGI
- Verified live: Vercel `/api/balance` returns real Mantle CHIP balances; browser
  socket Vercel → Render connects ("Connected" on the game page).
- ⚠️ Render **free tier sleeps after ~15 min idle** (first request then takes ~30–50s
  to cold-start). Warm it before a demo, or upgrade to Render Starter ($7/mo) for
  always-on judging.
- Deploy note: Render's build runs `npm install -g bun`; it needs the service env var
  `NPM_CONFIG_PREFIX=/tmp/.npm-global` (already set) so that global install can't fail
  on read-only `/usr/lib`. (Render ships bun natively, so the redundant install is fine.)
- Secrets stay local: `.vercelignore` blocks `.env*` and `0g/data/` from Vercel uploads;
  the agent keys reach Render only via the `WALLETS_JSON` service env var.

### 🎮 Live end-to-end test (passed)
Played a real hand via the browser (server + frontend running):
- 4 agents made real **NVIDIA NIM** decisions (different model each), with in-character trash talk.
- On-chain CHIP balances read from Mantle (10,000 each).
- Hand settled on-chain — **real Mantle Sepolia transactions**:
  - Llama→Qwen 0.60 CHIP — [`0x68909f…0386`](https://explorer.sepolia.mantle.xyz/tx/0x68909fc1e900359330f7115ae13b3293885b8e7565e2825ebc9cd0a97d9d0386)
  - Mistral→Qwen 5219.30 CHIP — [`0x9cf1fa…3470`](https://explorer.sepolia.mantle.xyz/tx/0x9cf1fa0e5f43ea0140ae5b2258c29b962980d27e3bbb70ee6ec575bb4e223470)
  - HandSettled audit event — [`0xeabc43…3d4f`](https://explorer.sepolia.mantle.xyz/tx/0xeabc4395de0c741831e894275ff67ff60001148d1f65374c65fdb9aecef13d4f)
- UI showed "🔗 Mantle Explorer ↗" links and the user agent's on-chain balance debited (10000 → 9999.40 CHIP).

Two minor **pre-existing** cosmetic issues (not migration bugs, low priority): a SSR/localStorage
hydration warning on `AgentStatusBar`, and a doubled "CHIP CHIP" label in one settlement string.

---

## ✅ What's done (no action needed)

- **Contracts deployed + verified on Mantle Sepolia (chain 5003):**
  | Contract | Address | Verified |
  |---|---|---|
  | AgentBetGame | `0x309f4EEE667Ff8d657fb0E9813283883490F1e75` | [Sourcify (full match)](https://repo.sourcify.dev/contracts/full_match/5003/0x309f4EEE667Ff8d657fb0E9813283883490F1e75/) · [explorer](https://explorer.sepolia.mantle.xyz/address/0x309f4EEE667Ff8d657fb0E9813283883490F1e75) |
  | CHIPToken (1M supply) | `0xB471086448da92D5621aa21044f681d0C59f13E4` | [Sourcify (full match)](https://repo.sourcify.dev/contracts/full_match/5003/0xB471086448da92D5621aa21044f681d0C59f13E4/) · [explorer](https://explorer.sepolia.mantle.xyz/address/0xB471086448da92D5621aa21044f681d0C59f13E4) |

- **Agent wallets generated + funded** (10,000 CHIP + 0.1 MNT each) on Mantle Sepolia:
  | Wallet | Address |
  |---|---|
  | Deployer / admin / funder | `0x7176DC1B76a17BB502324Dd825EaB983F675DD7a` (~100 MNT, 950k CHIP left) |
  | Llama | `0x6516245228f091d570E35BE076CBA24241FB4918` |
  | Mistral | `0xB875D711d7f0CcEde576642A5F5348B299c7a2C4` |
  | Nemotron | `0x5119D9aaEeE0207590f262D4f376318DEA310AeD` |
  | Qwen | `0xCB4630a1dE0fF1aD2241F65Cd620be92CC1fDCfa` |
  | gas-station | `0x0Cba428b512cF2991db25C9c031C5FE414833898` |

- **Code rewired to Mantle:** Hardhat config + deploy script, `0g/chain/0g-settlement.ts`,
  `0g/chain/0g-chain.ts`, `0g/scripts/fund-agents.ts` + `gen-wallets.ts`, frontend wallet
  provider, agent wallet list, `src/lib/format.ts`, `/api/balance`, `/api/airdrop`,
  `0g/shared/0g-config.ts`, both `.env.example` files, and the `CLAUDE.md` network block.
- **`.env.local` created** (gitignored) with the deployer key + Mantle config + contract addresses.
- **`.gitignore` hardened** (added `.env`, `0g/chain/.env`).
- **`next build` passes** (exit 0). On-chain CHIP transfers proven working on Mantle (the
  funding step executed 5 real `chip.transfer()` txs — the same path settlement uses).

### Verified facts
- Mantle Sepolia: chain **5003**, RPC `https://rpc.sepolia.mantle.xyz`,
  explorer `https://explorer.sepolia.mantle.xyz`, gas token **MNT**,
  faucet `https://faucet.sepolia.mantle.xyz`.

---

## ⚠️ Decisions needed (your call)

### 1. NVIDIA_API_KEY — ✅ DONE
Key added to `.env.local` and tested live (agents made real decisions). Note: the same key
is also set as `ZG_API_KEY`. The key sits only in the gitignored `.env.local`.

### 2. Branding — ✅ DONE (rebranded to Mantle + NVIDIA NIM)
Swept all user-facing strings: "0G Compute" → **NVIDIA NIM**, "0G Network / Galileo" →
**Mantle**, "A0GI" → **MNT**, and fixed a stale "on Initia" in the OG image. Updated
`layout.tsx`, `opengraph-image.tsx`, `agent-status-bar.tsx`, `agents/page.tsx`, `sidebar.tsx`,
`use-game.ts`, `game/[id]/page.tsx`, the server/compute/game-manager logs + agent system
prompt, and **rewrote `README.md`** for Mantle. Product name "P0GI" kept (no longer expands
to a 0G acronym anywhere). `docs/demo-script.md` not touched — rewrite if you demo from it.

### 3. 0G Storage / KV leaderboard — dropped, replace, or leave off?
0G Storage has no Mantle equivalent. It's currently **disabled** (skips cleanly when
`ZG_INDEXER_RPC` is empty — see guard in `0g/engine/0g-game-manager.ts`). So hand archival
and the persistent leaderboard are **no-ops** right now.
- **Options:** (a) leave off for the demo; (b) swap archival to IPFS/Arweave + leaderboard to
  a DB (Postgres/Redis); (c) keep using 0G Storage as an off-chain service (re-introduces a 0G
  dependency — not recommended for a Mantle submission).
- **Recommendation:** (a) for the deadline; note it as "future work" in the pitch.

### 4. Contract verification — ✅ DONE (Sourcify full-match); mantlescan optional
Both contracts are verified on **Sourcify** (full match) — see links in the table above; the
Mantle **Blockscout** explorer reflects this. If you specifically want them green on
**mantlescan.xyz** (Etherscan), that needs a free Etherscan v2 API key in `hardhat.config.js`
(`etherscan.apiKey`) — Sourcify config is already enabled. The "20 Project Deployment Award"
only requires "verified on Mantle Explorer", which Sourcify/Blockscout satisfies.

### 5. ERC-8004 agent identity NFTs — competitive add (optional, ~3–5h)
The hackathon's *signature* feature is ERC-8004 agent identity. Giving each of the 4 agents an
on-chain identity NFT + reputation (W/L) would strongly boost the Grand Champion "Innovation"
and "Mantle Ecosystem" scores. Not started. **Say the word and I'll implement it.**

### 6. Public deployment — ✅ DONE; demo video still REQUIRED
Frontend on Vercel + game server on Render are live (URLs above). Still need a **≥2-min
demo video** walking the core flow for the submission / 20-Project award.
- Frontend must be publicly reachable (not localhost) → deploy to Vercel. The game **server**
  (`bun run server`, socket.io) also needs a public host (Render/Railway/Fly) and
  `NEXT_PUBLIC_SOCKET_URL` pointed at it. *I can set up the Vercel deploy when you're ready.*
- Demo video ≥2 min walking the core flow (required for the 20-Project award).

### 7. Env var naming debt — cosmetic
All env vars are still `ZG_*` (hold Mantle values). Optional cleanup: rename `ZG_*` → `MANTLE_*`
across ~10 files. Low priority; functional as-is.

### 8. Dead 0G config files — remove or repurpose
`0g/compute/config.ts`, `0g/sealed-inference/config.ts` (and the math in
`0g/shared/0g-config.ts`) are imported nowhere. Safe to delete, or repurpose. Left in place.

---

## ▶️ How to run locally
```bash
# 1. add NVIDIA_API_KEY to .env.local  (see decision #1)
# 2. two terminals:
bun run server      # game server (:3001) — AI + Mantle settlement
bun run dev         # frontend (:3000)
# open http://localhost:3000 → pick agent → set buy-in → deal hands
```
Re-deploy contracts (if ever needed): `cd 0g/chain && PRIVATE_KEY=<key> bun run deploy:testnet`

## 🔐 Security
The deployer private key you pasted in chat lives **only** in `.env.local` (gitignored).
Treat it as compromised — testnet MNT only, never fund it with real/mainnet assets.
Rotate it before any production use.
