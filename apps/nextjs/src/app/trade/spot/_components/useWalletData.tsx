"use client"

import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react"

import { useGetUserWalletsQuery } from "@shotgun/hooks/execution"
import { useGetWalletBalancesQuery } from "@shotgun/hooks/spot"
import { WalletBalances } from "node_modules/@shotgun/hooks/src/spot/useGetWalletBalancesQuery"

import { Wallet } from "@shotgun/types/account"
import { ChainKeys } from "@shotgun/types/chains"
import { TokenInfo } from "@shotgun/types/trending"
import { useAccountStore } from "@shotgun/zustand"

import {
  useWalletBalancesWebsocketClient,
  WalletBalance,
  WalletBalancesWebsocketContext,
} from "~/app/traders/favorites/WalletBalancesWebsocketProvider"
import { executionApiBaseUrl, solanaApiBaseUrl } from "~/constants"
import { SOL_ADDRESS } from "~/constants/solana"

type WebsocketBalances = Record<string, Record<string, WalletBalance>>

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

type UseWalletBalancesManagerProps = {
  walletAddresses: string[]
  tokenBalancesByWallet: WalletBalances
  websocketProvider: typeof WalletBalancesWebsocketContext extends React.Context<infer T>
    ? T
    : never
}

function useWalletBalancesManager({
  walletAddresses,
  tokenBalancesByWallet,
  websocketProvider,
}: UseWalletBalancesManagerProps) {
  const [mergedTokenBalancesByWallet, setMergedTokenBalancesByWallet] = useState<WalletBalances>({})
  const [websocketBalances, setWebsocketBalances] = useState<WebsocketBalances>({})

  const prevWalletAddressesRef = useRef<string[]>([])

  const handleBalanceUpdate = useCallback(
    (address: string) => (balance: WalletBalance) => {
      setWebsocketBalances((prev) => ({
        ...prev,
        [address]: {
          ...prev[address],
          [balance.token]: balance,
        },
      }))
    },
    []
  )

  useEffect(() => {
    void (async () => {
      const merged = await mergeWebsocketBalances(tokenBalancesByWallet, websocketBalances)
      setMergedTokenBalancesByWallet(merged)
    })()
  }, [tokenBalancesByWallet, websocketBalances])

  useEffect(() => {
    if (!websocketProvider) return

    const prevWalletAddresses = prevWalletAddressesRef.current
    const removedWallets = prevWalletAddresses.filter((addr) => !walletAddresses.includes(addr))
    const addedWallets = walletAddresses.filter((addr) => !prevWalletAddresses.includes(addr))

    removedWallets.forEach((address) => {
      const room = `balances:${address}` as const
      websocketProvider.unsubscribe(room)
    })

    addedWallets.forEach((address) => {
      const room = `balances:${address}` as const
      websocketProvider.subscribe(room)
      websocketProvider.registerBalanceListener(room, handleBalanceUpdate(address))
    })

    prevWalletAddressesRef.current = walletAddresses
  }, [websocketProvider, walletAddresses, handleBalanceUpdate])

  const mergeWebsocketBalances = async (
    apiBalances: WalletBalances,
    wsBalances: WebsocketBalances
  ): Promise<WalletBalances> => {
    const merged: WalletBalances = { ...apiBalances }
    for (const address in wsBalances) {
      if (!merged[address]) merged[address] = {}
      const mergedTokens = merged[address]
      const wsTokens = wsBalances[address]
      for (const token in wsTokens) {
        const wsData = wsTokens[token]
        if (!wsData) continue
        if (mergedTokens[token]) {
          mergedTokens[token] = {
            ...mergedTokens[token],
            balance: String(wsData.amount),
            price: mergedTokens[token].price,
          }
          continue
        }
        const url = new URL(`${solanaApiBaseUrl}/tokens/${token}/info`)
        const res = await fetch(url.toString())
        if (!res.ok) continue
        const tokenInfo = (await res.json()) as TokenInfo
        const decimals = tokenInfo.metadata.decimals ?? 0
        mergedTokens[token] = {
          raw_balance: String(wsData.amount * Math.pow(10, decimals)),
          balance: String(wsData.amount),
          decimals,
          price: tokenInfo.pool.price,
          metadata: {
            name: tokenInfo.metadata.name ?? "",
            "name:": tokenInfo.metadata.name ?? "",
            symbol: tokenInfo.metadata.symbol ?? "",
            image: tokenInfo.metadata.image ?? "",
          },
        }
      }
    }
    return merged
  }
  return mergedTokenBalancesByWallet
}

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

  const websocketProvider = useWalletBalancesWebsocketClient()

  const mergedTokenBalancesByWallet = useWalletBalancesManager({
    walletAddresses,
    tokenBalancesByWallet,
    websocketProvider,
  })

  const { totalWalletBalances, balancesByWallet } = useMemo(() => {
    const balancesByWallet: Record<string, { solValue: number; solAmount: number }> = {}

    const totalWalletBalances = Object.entries(mergedTokenBalancesByWallet).reduce(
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
  }, [mergedTokenBalancesByWallet])

  const value = useMemo(
    () => ({
      wallets,
      spotWallets,
      perpsWallet,
      walletBalances: mergedTokenBalancesByWallet,
      isLoadingWallets,
      totalWalletBalances,
      balancesByWallet,
      isLoadingBalances,
    }),
    [
      wallets,
      spotWallets,
      perpsWallet,
      mergedTokenBalancesByWallet,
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
