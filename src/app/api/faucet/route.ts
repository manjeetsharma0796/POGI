import { NextRequest, NextResponse } from "next/server"
import { ethers } from "ethers"

/**
 * POST /api/faucet
 * Body: { agent: "Llama" | "Mistral" | "Nemotron" | "Qwen", amount?: number (CHIP) }
 *
 * Tops up a chosen agent's wallet with CHIP from the treasury (funder) wallet on
 * Mantle Sepolia. The faucet only funds the known agent wallets — never arbitrary
 * addresses — so it can't be used to drain the treasury to an attacker.
 */

const RPC = process.env.ZG_RPC_URL || "https://rpc.sepolia.mantle.xyz"
const CHAIN_ID = 5003
const CHIP = process.env.ZG_CHIP_TOKEN_ADDRESS
const FUNDER_KEY = process.env.FUNDER_PRIVATE_KEY || process.env.ZG_PRIVATE_KEY

// Mantle Sepolia agent wallets — faucet targets are restricted to these.
const AGENT_WALLETS: Record<string, string> = {
  Llama: "0x6516245228f091d570E35BE076CBA24241FB4918",
  Mistral: "0xB875D711d7f0CcEde576642A5F5348B299c7a2C4",
  Nemotron: "0x5119D9aaEeE0207590f262D4f376318DEA310AeD",
  Qwen: "0xCB4630a1dE0fF1aD2241F65Cd620be92CC1fDCfa",
}

const ERC20_ABI = [
  "function transfer(address to, uint256 value) external returns (bool)",
  "function balanceOf(address account) external view returns (uint256)",
] as const

const DEFAULT_CHIP = 5000
const MAX_CHIP = 20000
const COOLDOWN_MS = 20_000
const lastFund = new Map<string, number>()

export async function POST(req: NextRequest) {
  let body: { agent?: string; amount?: number }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "invalid json" }, { status: 400 })
  }

  const agent = body.agent ?? ""
  const to = AGENT_WALLETS[agent]
  if (!to) {
    return NextResponse.json({ error: "unknown agent" }, { status: 400 })
  }
  if (!CHIP || !FUNDER_KEY) {
    return NextResponse.json({ error: "faucet not configured (missing token/funder env)" }, { status: 500 })
  }

  const amount = Math.min(MAX_CHIP, Math.max(1, Math.floor(body.amount ?? DEFAULT_CHIP)))

  // Light per-agent cooldown to avoid burning treasury gas on spam.
  const now = Date.now()
  const last = lastFund.get(agent) ?? 0
  if (now - last < COOLDOWN_MS) {
    const wait = Math.ceil((COOLDOWN_MS - (now - last)) / 1000)
    return NextResponse.json({ error: `Cooldown — wait ${wait}s before funding ${agent} again` }, { status: 429 })
  }

  try {
    const provider = new ethers.JsonRpcProvider(RPC, CHAIN_ID)
    const funder = new ethers.Wallet(FUNDER_KEY, provider)
    const chip = new ethers.Contract(CHIP, ERC20_ABI, funder)
    const value = ethers.parseEther(String(amount))

    const treasury: bigint = await chip.balanceOf(funder.address)
    if (treasury < value) {
      return NextResponse.json({ error: "Faucet treasury is empty" }, { status: 503 })
    }

    lastFund.set(agent, now)
    const tx = await chip.transfer(to, value)
    await tx.wait(1)
    const newBalance: bigint = await chip.balanceOf(to)

    return NextResponse.json({
      ok: true,
      agent,
      to,
      amount,
      txHash: tx.hash,
      newBalance: ethers.formatEther(newBalance),
      explorer: `https://explorer.sepolia.mantle.xyz/tx/${tx.hash}`,
    })
  } catch (e: any) {
    lastFund.delete(agent) // failed — allow retry without waiting the cooldown
    return NextResponse.json({ error: e?.message?.slice(0, 140) ?? "faucet failed" }, { status: 500 })
  }
}
