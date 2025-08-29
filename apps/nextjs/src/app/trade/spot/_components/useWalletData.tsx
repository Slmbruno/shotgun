"use client"

import { createContext, ReactNode, useContext, useEffect, useMemo } from "react"

import { useGetUserWalletsQuery } from "@shotgun/hooks/execution"
import { WalletBalances } from "node_modules/@shotgun/hooks/src/spot/useGetWalletBalancesQuery"

import { Wallet } from "@shotgun/types/account"
import { ChainKeys } from "@shotgun/types/chains"
import { SOL_ADDRESS, USDC_SOL_ADDRESS } from "@shotgun/types/solana"
import { useAccountStore } from "@shotgun/zustand"

import { executionApiBaseUrl } from "~/constants"
import { useWalletBalancesStore } from "./useWalletBalancesStore"

const WalletDataContext = createContext<{
  wallets: Wallet[] | undefined
  spotWallets: Wallet[] | undefined
  perpsWallet: Wallet | undefined
  walletBalances: WalletBalances | undefined
  isLoadingWallets: boolean
  isLoadingBalances: boolean
  totalWalletBalances: { totalSolAmount: number; totalSolValue: number }
  balancesByWallet: Record<
    string,
    { solValue: number; solAmount: number; usdcValue: number; usdcAmount: number }
  >
} | null>(null)

export const WalletDataProvider = ({ children }: { children: ReactNode }) => {
  const { data: walletsApi, isLoading: isLoadingWallets } =
    useGetUserWalletsQuery(executionApiBaseUrl)

  const storeWallets = useAccountStore((s) => s.wallets)
  const balances = useWalletBalancesStore((s) => s.balances)
  const isInitialized = useWalletBalancesStore((s) => s.isInitialized)
  const isInitializing = useWalletBalancesStore((s) => s.isInitializing)
  const isFetchingMetadata = useWalletBalancesStore((s) => s.isFetchingMetadata)
  const tokensWithoutMetadata = useWalletBalancesStore((s) => s.tokensWithoutMetadata)
  const { init, fetchMissingMetadata } = useWalletBalancesStore((s) => s.actions)

  //todo: there might be a better way to do this
  const wallets = useMemo(() => {
    return walletsApi?.map((wallet) => {
      const storeWallet = storeWallets[wallet.address]

      return { ...wallet, wallet_name: storeWallet?.wallet_name ?? wallet.wallet_name }
    })
  }, [storeWallets, walletsApi])

  const { spotWallets, perpsWallet } = useMemo(() => {
    return {
      spotWallets: wallets?.filter((wallet) => wallet.chain === ChainKeys.SOLANA),
      perpsWallet: wallets?.find((wallet) => wallet.chain === ChainKeys.HYPERLIQUID),
    }
  }, [wallets])

  const { totalWalletBalances, balancesByWallet } = useMemo(() => {
    const balancesByWallet: Record<
      string,
      { solValue: number; solAmount: number; usdcValue: number; usdcAmount: number }
    > = {}

    const totalWalletBalances = Object.entries(balances).reduce(
      (acc, [address, tokenBalances]) => {
        if (!address) return acc

        const solData = tokenBalances[SOL_ADDRESS]
        const usdcData = tokenBalances[USDC_SOL_ADDRESS]
        const solAmount = Number(solData?.balance ?? 0)
        const solValue = solAmount * (solData?.price ?? 0)

        const usdcAmount = Number(usdcData?.balance ?? 0)
        const usdcValue = usdcAmount * (usdcData?.price ?? 0)

        balancesByWallet[address] = { solValue, solAmount, usdcValue, usdcAmount }

        return {
          totalSolAmount: acc.totalSolAmount + solAmount,
          totalSolValue: acc.totalSolValue + solValue,
          totalUsdcAmount: acc.totalUsdcAmount + usdcAmount,
          totalUsdcValue: acc.totalUsdcValue + usdcValue,
        }
      },
      { totalSolAmount: 0, totalSolValue: 0, totalUsdcAmount: 0, totalUsdcValue: 0 }
    )

    return { totalWalletBalances, balancesByWallet }
  }, [balances])

  useEffect(() => {
    if (!isInitialized && !isInitializing && spotWallets && spotWallets.length > 0) {
      void init(spotWallets.map((wallet) => wallet.address))
    }
  }, [isInitialized, isInitializing, init, spotWallets])

  useEffect(() => {
    if (isFetchingMetadata || tokensWithoutMetadata.size === 0) return

    void fetchMissingMetadata()
  }, [fetchMissingMetadata, tokensWithoutMetadata.size, isFetchingMetadata])

  return (
    <WalletDataContext.Provider
      value={{
        wallets,
        spotWallets,
        perpsWallet,
        walletBalances: balances,
        isLoadingWallets,
        totalWalletBalances,
        balancesByWallet,
        isLoadingBalances: isInitializing,
      }}
    >
      {children}
    </WalletDataContext.Provider>
  )
}

export const useWalletDataClient = () => {
  const context = useContext(WalletDataContext)

  if (!context) {
    throw new Error("useWalletData must be used within a WalletDataProvider")
  }

  return context
}

export default useWalletDataClient
