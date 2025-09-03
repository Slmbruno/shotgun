import { enableMapSet } from "immer"
import { create } from "zustand"
import { devtools, persist } from "zustand/middleware"
import { immer } from "zustand/middleware/immer"

import { UserProfile, UserTradeForChart, Wallet } from "@shotgun/types/account"
import { CurrencyKeys } from "@shotgun/types/currencies"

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

type WalletAddress = string
type TokenAddress = string

interface Actions {
  setProfile: (profile: UserProfile | null) => void
  setAuthToken: (token: string | null) => void
  setActiveWallet: (address: string) => void
  setPrimaryWallet: (address: string) => void

  setWallets: (wallets: Record<string, Wallet>) => void
  updateWallet: (wallet: Wallet) => void
  removeWallet: (address: string) => void
  setOnboarded: (onboarded: boolean) => void
  setCustomCode: () => void

  formatDate: (format: DateFormat) => void

  toggleFlashBuy: () => void
  updateCurrency: (currency: CurrencyInfo) => void

  toggleFRFavorite: (denom: string) => void
  toggleOIFavorite: (denom: string) => void
  setFirstTradeCompleted: (completed: boolean) => void

  addUserTransactions: (txs: UserTradeForChart[]) => void
  resetAccountStore: () => void
}

export interface AccountStoreState {
  profile: UserProfile | null
  authToken: string | null
  username: string | null
  onboarded: boolean
  customCode: boolean
  activeWallets: string[]
  primaryWallet: string | null
  wallets: Record<string, Wallet>
  dateFormat: DateFormat
  flashBuy: boolean // TODO: is this something we want to persist????
  currency: CurrencyInfo
  favorites: { fr: string[]; oi: string[] }
  userTransactions: Record<WalletAddress, Record<TokenAddress, UserTradeForChart[]>>
  firstTradeCompleted: boolean
  actions: Actions
}

const initialState: Omit<AccountStoreState, "actions"> = {
  profile: null,
  authToken: null,
  username: null,
  onboarded: false,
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
          setOnboarded: (onboarded: boolean) => set({ onboarded }),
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
          addUserTransactions: (txs: UserTradeForChart[]) => {
            set((state) => {
              txs.forEach((tx) => {
                const wallet = tx.wallet
                const tokenAddress = tx.tokenAddress
                if (!state.userTransactions[wallet]) {
                  state.userTransactions[wallet] = {}
                }
                if (!Array.isArray(state.userTransactions[wallet][tokenAddress])) {
                  state.userTransactions[wallet][tokenAddress] = []
                }
                const existingTxs = state.userTransactions[wallet][tokenAddress]
                const filteredTxs = existingTxs.filter((existingTx) => existingTx.tx !== tx.tx)
                state.userTransactions[wallet][tokenAddress] = [...filteredTxs, tx]
              })
            })
          },
          setFirstTradeCompleted: (completed: boolean) => {
            set({ firstTradeCompleted: completed }, false, `setFirstTradeCompleted: ${completed}`)
          },
          resetAccountStore: () => {
            set(initialState)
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
