"use client"

import { createContext, ReactNode, useContext, useMemo } from "react"

import { useGetUserWalletsQuery } from "@shotgun/hooks/execution"
import { useGetWalletBalancesQuery } from "@shotgun/hooks/spot"
import { WalletBalances } from "node_modules/@shotgun/hooks/src/spot/useGetWalletBalancesQuery"

import { Wallet } from "@shotgun/types/account"
import { ChainKeys } from "@shotgun/types/chains"
import { useAccountStore } from "@shotgun/zustand"

import { executionApiBaseUrl, solanaApiBaseUrl } from "~/constants"
import { SOL_ADDRESS } from "~/constants/solana"

const WalletDataContext = createContext<{
  wallets: Wallet[] | undefined
  spotWallets: Wallet[] | undefined
  perpsWallet: Wallet | undefined
  walletBalances: WalletBalances | undefined
  isLoadingWallets: boolean
  isLoadingBalances: boolean
  totalWalletBalances: { totalSolAmount: number; totalSolValue: number }
  balancesByWallet: Record<string, { solValue: number; solAmount: number }>
} | null>(null)

export const WalletDataProvider = ({ children }: { children: ReactNode }) => {
  const { data: walletsApi, isLoading: isLoadingWallets } =
    useGetUserWalletsQuery(executionApiBaseUrl)

  const storeWallets = useAccountStore((s) => s.wallets)

  //todo: there might be a better way to do this
  const wallets = useMemo(() => {
    return walletsApi?.map((wallet) => {
      const storeWallet = storeWallets[wallet.address]

      return {
        ...wallet,
        wallet_name: storeWallet?.wallet_name ?? wallet.wallet_name,
      }
    })
  }, [storeWallets, walletsApi])

  const { spotWallets, perpsWallet } = useMemo(() => {
    return {
      spotWallets: wallets?.filter((wallet) => wallet.chain === ChainKeys.SOLANA),
      perpsWallet: wallets?.find((wallet) => wallet.chain === ChainKeys.HYPERLIQUID),
    }
  }, [wallets])

  const walletAddresses = useMemo(() => {
    return spotWallets?.map((wallet) => wallet.address) ?? []
  }, [spotWallets])

  const { data: tokenBalancesByWallet, pending: isLoadingBalances } = useGetWalletBalancesQuery(
    solanaApiBaseUrl,
    { addresses: walletAddresses }
  )

  const { totalWalletBalances, balancesByWallet } = useMemo(() => {
    const balancesByWallet: Record<string, { solValue: number; solAmount: number }> = {}

    const totalWalletBalances = Object.entries(tokenBalancesByWallet).reduce(
      (acc, [address, tokenBalances]) => {
        if (!address) return acc

        const solData = tokenBalances[SOL_ADDRESS]

        const solAmount = Number(solData?.balance ?? 0)

        const solValue = solAmount * (solData?.price ?? 0)

        balancesByWallet[address] = { solValue, solAmount }

        return {
          totalSolAmount: acc.totalSolAmount + solAmount,
          totalSolValue: acc.totalSolValue + solValue,
        }
      },
      { totalSolAmount: 0, totalSolValue: 0 }
    )

    return { totalWalletBalances, balancesByWallet }
  }, [tokenBalancesByWallet])

  const value = useMemo(
    () => ({
      wallets,
      spotWallets,
      perpsWallet,
      walletBalances: tokenBalancesByWallet,
      isLoadingWallets,
      totalWalletBalances,
      balancesByWallet,
      isLoadingBalances,
    }),
    [
      wallets,
      spotWallets,
      perpsWallet,
      tokenBalancesByWallet,
      isLoadingWallets,
      totalWalletBalances,
      balancesByWallet,
      isLoadingBalances,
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
