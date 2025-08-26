import { enableMapSet } from "immer"
import { create } from "zustand"
import { devtools, persist } from "zustand/middleware"
import { immer } from "zustand/middleware/immer"

import { UserProfile, Wallet } from "@shotgun/types/account"
import { CurrencyKeys } from "@shotgun/types/currencies"
import handleApiResponse from "@shotgun/utils/api"

enableMapSet()

interface CurrencyInfo {
  id: string | null
  key: CurrencyKeys
  symbol?: string
}

export enum DateFormat {
  EN_GB = "en-GB",
  EN_US = "en-US",
  EN_ZA = "en-ZA",
}

interface Actions {
  initializeStore: (baseUrl: string) => Promise<void>

  setProfile: (profile: UserProfile | null) => void
  setAuthToken: (token: string | null) => void
  setActiveWallet: (address: string) => void
  setPrimaryWallet: (address: string) => void

  setWallets: (wallets: Record<string, Wallet>) => void
  updateWallet: (wallet: Wallet) => void
  removeWallet: (address: string) => void
  setCustomCode: () => void

  formatDate: (format: DateFormat) => void

  toggleFlashBuy: () => void
  updateCurrency: (currency: CurrencyInfo) => void

  toggleFRFavorite: (denom: string) => void
  toggleOIFavorite: (denom: string) => void
  setFirstTradeCompleted: (completed: boolean) => void

  addUserTransactions: (txs: WalletTradeFull[]) => void
  clearUserTransactions: () => void
  fetchUserTransactions: (baseUrl: string) => Promise<void>
}

export type WalletTradeTokenInfo = {
  name?: string | null
  symbol?: string | null
  image?: string | null
  decimals?: number | null
}

export type WalletTradeTokenDetails = {
  address: string
  amount: number
  price_usd: number
  token: WalletTradeTokenInfo
}

export type UsdSol = {
  usd: number
  sol?: number | null
}

export type WalletTrade = {
  tx: string
  from_: WalletTradeTokenDetails
  to: WalletTradeTokenDetails
  price: UsdSol
  volume: UsdSol
  wallet: string
  program: string
  time: number
}

export type WalletTradeFull = WalletTrade & {
  type: "buy" | "sell"
  pools: string[]
}

export type WalletTradesResponse = {
  trades: (WalletTrade & { from: WalletTradeTokenDetails })[]
  nextCursor: string | null
  hasNextPage: boolean
}

const SOL_ADDRESS = "So11111111111111111111111111111111111111111"
const WSOL_ADDRESS = "So11111111111111111111111111111111111111112"

export interface AccountStoreState {
  profile: UserProfile | null
  authToken: string | null
  username: string | null
  customCode: boolean
  activeWallets: string[]
  primaryWallet: string | null
  wallets: Record<string, Wallet>
  dateFormat: DateFormat
  flashBuy: boolean // TODO: is this something we want to persist????
  currency: CurrencyInfo
  favorites: { fr: string[]; oi: string[] }
  userTransactions: Record<string, WalletTradeFull[]>
  firstTradeCompleted: boolean
  actions: Actions
}

const initialState: Omit<AccountStoreState, "actions"> = {
  profile: null,
  authToken: null,
  username: null,
  customCode: false,
  activeWallets: [],
  dateFormat: DateFormat.EN_GB,
  primaryWallet: null,
  wallets: {},
  currency: {
    id: null,
    key: CurrencyKeys.USD,
    symbol: "$",
  },
  favorites: {
    fr: [],
    oi: [],
  },
  userTransactions: {},
  flashBuy: false,
  firstTradeCompleted: false,
}

const useAccountStore = create<AccountStoreState>()(
  devtools(
    persist(
      immer((set, get) => ({
        ...initialState,
        actions: {
          initializeStore: async (baseUrl: string) => {
            const accountDataPromises = [get().actions.fetchUserTransactions(baseUrl)]
            await Promise.allSettled(accountDataPromises)
          },
          fetchUserTransactions: async (baseUrl: string) => {
            const { activeWallets } = get()
            if (!activeWallets.length) return

            try {
              const allTxs: Record<string, WalletTradeFull[]> = {}
              for (const wallet of activeWallets) {
                let cursor: string | null = null
                let hasNextPage = true
                allTxs[wallet] = []

                do {
                  const url = new URL(`${baseUrl}/wallet/${wallet}/trades`)
                  if (cursor) url.searchParams.set("cursor", cursor)
                  const res = await fetch(url.toString())
                  const data = await handleApiResponse<WalletTradesResponse>(res)
                  allTxs[wallet] = allTxs[wallet].concat(
                    data.trades.map((trade) => ({
                      ...trade,
                      from_: trade.from,
                      type:
                        trade.from.address === SOL_ADDRESS || trade.from.address === WSOL_ADDRESS
                          ? "buy"
                          : "sell",
                      pools: [],
                    }))
                  )
                  cursor = data.nextCursor
                  hasNextPage = data.hasNextPage
                } while (hasNextPage && cursor)
              }
              const tokenTxs: Record<string, Record<string, WalletTradeFull>> = {}
              Object.values(allTxs).forEach((trades) => {
                trades.forEach((tx: WalletTradeFull) => {
                  const tokenAddress = tx.type === "buy" ? tx.to.address : tx.from_.address
                  if (!tokenTxs[tokenAddress]) tokenTxs[tokenAddress] = {}
                  tokenTxs[tokenAddress][tx.tx] = tx
                })
              })
              set({
                userTransactions: Object.fromEntries(
                  Object.entries(tokenTxs).map(([tokenAddress, txMap]) => [
                    tokenAddress,
                    Object.values(txMap),
                  ])
                ),
              })
            } catch (error) {
              console.error("Error fetching user transactions:", error)
            }
          },
          setCustomCode: () => set({ customCode: true }),
          setProfile: (profile) => set({ profile }),
          setAuthToken: (authToken) => set({ authToken }),
          setPrimaryWallet: (address) => set({ primaryWallet: address }),
          toggleFlashBuy: () => {
            set({ flashBuy: !get().flashBuy })
          },
          updateCurrency(newCurrency) {
            set({ currency: newCurrency }, false, `updateCurrency (${newCurrency.id})`)
          },
          updateWallet(wallet: Wallet) {
            set((state) => ({
              wallets: { ...state.wallets, [wallet.address]: wallet },
            }))
          },
          removeWallet(address: string) {
            set((state) => ({
              wallets: Object.fromEntries(
                Object.entries(state.wallets).filter(([key]) => key !== address)
              ),
            }))
          },
          setWallets(wallets) {
            set({ wallets }, false, `setWallets (${Object.keys(wallets).length})`)
          },
          setActiveWallet(address: string) {
            const currentActiveWallets = get().activeWallets

            if (currentActiveWallets.length === 1 && currentActiveWallets[0] === address) {
              return
            }

            set(
              (state) => ({
                ...state,
                activeWallets: state.activeWallets.includes(address)
                  ? state.activeWallets.filter((w) => w !== address)
                  : [...state.activeWallets, address],
              }),
              false,
              `setActiveWallet(${address})`
            )
          },
          formatDate(format) {
            set({ dateFormat: format }, false, `formatDate (${format})`)
          },
          toggleFRFavorite(denom: string) {
            set(
              (state) => ({
                ...state,
                favorites: {
                  ...state.favorites,
                  fr: state.favorites.fr.includes(denom)
                    ? state.favorites.fr.filter((e) => e !== denom)
                    : [...state.favorites.fr, denom],
                },
              }),
              false,
              `toggleFRFavorite: ${denom}`
            )
          },
          toggleOIFavorite(denom: string) {
            set(
              (state) => ({
                ...state,
                favorites: {
                  ...state.favorites,
                  oi: state.favorites.oi.includes(denom)
                    ? state.favorites.oi.filter((e) => e !== denom)
                    : [...state.favorites.oi, denom],
                },
              }),
              false,
              `toggleOIFavorite: ${denom}`
            )
          },
          addUserTransactions: (txs: WalletTradeFull[]) => {
            set((state) => {
              txs.forEach((tx) => {
                const tokenAddress = tx.type === "buy" ? tx.to.address : tx.from_.address
                const existing = state.userTransactions[tokenAddress] ?? []
                // Deduplicate by tx hash
                const allTxs = [...existing, tx]
                const deduped = Object.values(
                  allTxs.reduce<Record<string, WalletTradeFull>>((acc, t) => {
                    acc[t.tx] = t
                    return acc
                  }, {})
                )
                state.userTransactions[tokenAddress] = deduped
              })
            })
          },
          clearUserTransactions: () => {
            set({ userTransactions: {} })
          },
          setFirstTradeCompleted: (completed: boolean) => {
            set({ firstTradeCompleted: completed }, false, `setFirstTradeCompleted: ${completed}`)
          },
        },
      })),
      {
        name: "persist: shotgun-account",
        partialize: (state) =>
          Object.fromEntries(Object.entries(state).filter(([key]) => !["actions"].includes(key))),
      }
    ),
    {
      name: "Account Store",
      enabled: process.env.NODE_ENV === "development",
      trace: true,
    }
  )
)

export default useAccountStore
