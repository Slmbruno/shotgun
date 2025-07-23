"use client"

import { createContext, ReactNode, useContext, useMemo } from "react"

import { useGetUserWalletsQuery } from "@shotgun/hooks/execution"
import { useGetBatchSolanaWalletTokenBalancesQuery } from "node_modules/@shotgun/hooks/src/pulsar/useGetSolanaWalletTokenBalancesQuery"

import { Wallet } from "@shotgun/types/account"
import { ChainKeys } from "@shotgun/types/chains"
import { PulsarTokenData } from "@shotgun/types/pulsar"

import { executionApiBaseUrl } from "~/constants"
import { env } from "~/env"

const WalletDataContext = createContext<{
  wallets: Wallet[] | undefined
  spotWallets: Wallet[] | undefined
  perpsWallet: Wallet | undefined
  walletBalances: Record<string, Record<string, PulsarTokenData>>
  isLoadingWallets: boolean
  isLoadingBalances: boolean
  error: unknown
} | null>(null)

// TODO: check if portfolio balances should be here
export const WalletDataProvider = ({ children }: { children: ReactNode }) => {
  const {
    data: wallets,
    isLoading: isLoadingWallets,
    error: walletsError,
  } = useGetUserWalletsQuery(executionApiBaseUrl)

  const { spotWallets, perpsWallet } = useMemo(() => {
    return {
      spotWallets: wallets?.filter((wallet) => wallet.chain === ChainKeys.SOLANA),
      perpsWallet: wallets?.find((wallet) => wallet.chain === ChainKeys.HYPERLIQUID),
    }
  }, [wallets])

  const { data: walletBalances, pending: isLoadingBalances } =
    useGetBatchSolanaWalletTokenBalancesQuery(env.NEXT_PUBLIC_PULSAR_API_URL, {
      addresses: spotWallets?.map((wallet) => wallet.address) ?? [],
      authToken: env.NEXT_PUBLIC_DEV_ENV ? env.NEXT_PUBLIC_PULSAR_AUTH_TOKEN! : null,
    })

  const value = useMemo(
    () => ({
      wallets,
      spotWallets,
      perpsWallet,
      walletBalances,
      isLoadingWallets,
      isLoadingBalances,
      error: walletsError,
    }),
    [
      wallets,
      spotWallets,
      perpsWallet,
      walletBalances,
      isLoadingWallets,
      isLoadingBalances,
      walletsError,
    ]
  )

  return <WalletDataContext.Provider value={value}>{children}</WalletDataContext.Provider>
}

export const useWalletDataClient = () => {
  const context = useContext(WalletDataContext)

  if (!context) {
    throw new Error("useWalletData must be used within a WalletDataProvider")
  }

  return context
}

export default useWalletDataClient
