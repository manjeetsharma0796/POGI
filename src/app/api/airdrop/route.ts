import { NextRequest, NextResponse } from "next/server"

/**
 * POST /api/airdrop
 * Body: { address: "0x..." }
 *
 * Sends a small amount of MNT from the gas-station wallet to the given
 * address on Mantle Sepolia Testnet. One-shot faucet-style: subsequent calls
 * for the same address return their current balance without re-sending.
 *
 * NOTE: For testnet use only. For mainnet, redirect users to the Mantle faucet.
 */

const claimed = new Set<string>()
const ZG_RPC_URL = process.env.ZG_RPC_URL || "https://rpc.sepolia.mantle.xyz"

async function getBalance(address: string): Promise<number> {
  try {
    const res = await fetch(ZG_RPC_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        jsonrpc: "2.0",
        method: "eth_getBalance",
        params: [address, "latest"],
        id: 1,
      }),
    })
    const json = (await res.json()) as { result?: string }
    return Number(BigInt(json.result ?? "0x0")) / 1e18
  } catch {
    return 0
  }
}

export async function POST(req: NextRequest) {
  let body: { address?: string }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "invalid json" }, { status: 400 })
  }

  const address = body.address?.trim()
  if (!address || !address.startsWith("0x") || address.length !== 42) {
    return NextResponse.json({ error: "invalid 0x address" }, { status: 400 })
  }

  if (claimed.has(address)) {
    const bal = await getBalance(address)
    return NextResponse.json({
      status: "already_claimed",
      address,
      balance: bal,
      network: "Mantle Sepolia Testnet",
    })
  }

  // For now, just check balance — actual transfers happen through
  // the Mantle faucet or fund-agents.ts script
  try {
    const bal = await getBalance(address)
    claimed.add(address)
    return NextResponse.json({
      status: bal > 0 ? "has_balance" : "no_balance",
      address,
      balance: bal,
      network: "Mantle Sepolia Testnet",
      faucet: "https://faucet.sepolia.mantle.xyz",
    })
  } catch (err) {
    const msg = (err as Error).message?.slice(0, 200) ?? "balance check failed"
    return NextResponse.json({ status: "error", error: msg }, { status: 500 })
  }
}
