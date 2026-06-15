"use client"

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react"

// Mantle Sepolia Testnet
const CHAIN_ID = 5003
const CHAIN_ID_HEX = "0x138B"
const CHAIN_CONFIG = {
  chainId: CHAIN_ID_HEX,
  chainName: "Mantle Sepolia Testnet",
  nativeCurrency: { name: "Mantle", symbol: "MNT", decimals: 18 },
  rpcUrls: ["https://rpc.sepolia.mantle.xyz"],
  blockExplorerUrls: ["https://explorer.sepolia.mantle.xyz"],
}

interface EvmWalletState {
  address: string | null
  chainId: number | null
  isConnected: boolean
  isConnecting: boolean
  chipBalance: string | null
  a0giBalance: string | null
}

interface EvmWalletContextType extends EvmWalletState {
  connect: () => Promise<void>
  disconnect: () => void
  switchToZgChain: () => Promise<void>
  isCorrectChain: boolean
}

const EvmWalletContext = createContext<EvmWalletContextType>({
  address: null,
  chainId: null,
  isConnected: false,
  isConnecting: false,
  chipBalance: null,
  a0giBalance: null,
  connect: async () => {},
  disconnect: () => {},
  switchToZgChain: async () => {},
  isCorrectChain: false,
})

export function useEvmWallet() {
  return useContext(EvmWalletContext)
}

export function EvmWalletProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<EvmWalletState>({
    address: null,
    chainId: null,
    isConnected: false,
    isConnecting: false,
    chipBalance: null,
    a0giBalance: null,
  })

  const isCorrectChain = state.chainId === CHAIN_ID

  // Fetch CHIP balance from our API
  const fetchBalance = useCallback(async (addr: string) => {
    try {
      const res = await fetch(`/api/balance?address=${addr}`)
      const data = await res.json()
      setState(prev => ({
        ...prev,
        chipBalance: data.usdc ?? "0",
        a0giBalance: data.eth ?? "0",
      }))
    } catch {
      // ignore
    }
  }, [])

  // Connect via MetaMask / browser wallet
  const connect = useCallback(async () => {
    const eth = (window as any).ethereum
    if (!eth) {
      window.open("https://metamask.io/download/", "_blank")
      return
    }

    setState(prev => ({ ...prev, isConnecting: true }))
    try {
      const accounts: string[] = await eth.request({ method: "eth_requestAccounts" })
      const chainIdHex: string = await eth.request({ method: "eth_chainId" })
      const chainId = parseInt(chainIdHex, 16)

      if (accounts[0]) {
        localStorage.setItem("wallet_connected", "1")
        setState(prev => ({
          ...prev,
          address: accounts[0],
          chainId,
          isConnected: true,
          isConnecting: false,
        }))
        fetchBalance(accounts[0])
      }
    } catch {
      setState(prev => ({ ...prev, isConnecting: false }))
    }
  }, [fetchBalance])

  const disconnect = useCallback(() => {
    localStorage.removeItem("wallet_connected")
    setState({
      address: null,
      chainId: null,
      isConnected: false,
      isConnecting: false,
      chipBalance: null,
      a0giBalance: null,
    })
  }, [])

  // Switch to Mantle Sepolia Testnet
  const switchToZgChain = useCallback(async () => {
    const eth = (window as any).ethereum
    if (!eth) return
    try {
      await eth.request({ method: "wallet_switchEthereumChain", params: [{ chainId: CHAIN_ID_HEX }] })
    } catch (err: any) {
      // Chain not added — add it
      if (err.code === 4902) {
        await eth.request({ method: "wallet_addEthereumChain", params: [CHAIN_CONFIG] })
      }
    }
  }, [])

  // Listen for account/chain changes
  useEffect(() => {
    const eth = (window as any).ethereum
    if (!eth) return

    const handleAccountsChanged = (accounts: string[]) => {
      if (accounts.length === 0) {
        disconnect()
      } else {
        setState(prev => ({ ...prev, address: accounts[0], isConnected: true }))
        fetchBalance(accounts[0])
      }
    }

    const handleChainChanged = (chainIdHex: string) => {
      setState(prev => ({ ...prev, chainId: parseInt(chainIdHex, 16) }))
    }

    eth.on("accountsChanged", handleAccountsChanged)
    eth.on("chainChanged", handleChainChanged)

    // Only auto-restore the session if the user explicitly connected before.
    // A first-time visitor's wallet is never queried on load, so MetaMask can
    // never prompt on refresh — connecting is strictly click-driven.
    if (localStorage.getItem("wallet_connected") === "1") {
      eth.request({ method: "eth_accounts" }).then((accounts: string[]) => {
        if (accounts.length > 0) {
          eth.request({ method: "eth_chainId" }).then((chainIdHex: string) => {
            setState(prev => ({
              ...prev,
              address: accounts[0],
              chainId: parseInt(chainIdHex, 16),
              isConnected: true,
            }))
            fetchBalance(accounts[0])
          })
        } else {
          // MetaMask no longer reports an account — clear the stale flag.
          localStorage.removeItem("wallet_connected")
        }
      })
    }

    return () => {
      eth.removeListener("accountsChanged", handleAccountsChanged)
      eth.removeListener("chainChanged", handleChainChanged)
    }
  }, [disconnect, fetchBalance])

  return (
    <EvmWalletContext.Provider value={{ ...state, connect, disconnect, switchToZgChain, isCorrectChain }}>
      {children}
    </EvmWalletContext.Provider>
  )
}
