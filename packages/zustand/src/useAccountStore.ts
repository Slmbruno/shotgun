import { create } from "zustand"
import { devtools, persist } from "zustand/middleware"
import { immer } from "zustand/middleware/immer"

import { Wallet } from "@shotgun/types/account"
import { CurrencyKeys } from "@shotgun/types/currencies"

const SEVEN_DAYS_IN_SECONDS = 7 * 24 * 60 * 60

export type UserProfile = {
  _id: string
  email: string
  name: string
  profile_pic: string
  created_at: number
  last_logged_at: number
}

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

type LastSeen = Record<string, number>

interface Actions {
  setProfile: (profile: UserProfile | null) => void
  setAuthToken: (token: string | null) => void

  formatDate: (format: DateFormat) => void

  setUsername: (username: string) => void

  connect: (newAddress: string) => void
  disconnect: () => void
  toggleFlashBuy: () => void
  updateCurrency: (currency: CurrencyInfo) => void

  toggleFRFavorite: (denom: string) => void
  toggleOIFavorite: (denom: string) => void

  setLastSeenTraders: (lastSeenTraders: LastSeen) => void
  cleanupLastSeen: () => void

  addWallet: (apiKey: string, adress: string, name?: string) => void
  updateWallet: (wallet: Wallet) => void
  deleteWallet: (apiKey: string) => void
}

export interface AccountStoreState {
  profile: UserProfile | null
  authToken: string | null
  username: string | null
  wallet: Wallet | null
  wallets: Wallet[]
  dateFormat: DateFormat
  flashBuy: boolean // TODO: is this something we want to persist????
  currency: CurrencyInfo
  favorites: { fr: string[]; oi: string[] }
  lastSeenTraders: LastSeen
  actions: Actions
}

const initialState: Omit<AccountStoreState, "actions"> = {
  profile: null,
  authToken: null,
  username: null,
  wallet: null,
  wallets: [],
  dateFormat: DateFormat.EN_GB,
  currency: {
    id: null,
    key: CurrencyKeys.USD,
    symbol: "$",
  },
  favorites: {
    fr: [],
    oi: [],
  },
  flashBuy: false,
  lastSeenTraders: {},
}

const useAccountStore = create<AccountStoreState>()(
  devtools(
    persist(
      immer((set, get) => ({
        ...initialState,
        actions: {
          setProfile: (profile) => set({ profile }),
          setAuthToken: (authToken) => set({ authToken }),
          addWallet(apiKey, address, name) {
            const newWallet: Wallet = {
              name,
              apiKey,
              address,
              custodial: false,
              balance: 23,
              createdAt: Date.now(),
            }

            set((state) => ({ wallets: [...state.wallets, newWallet] }))
          },
          toggleFlashBuy: () => {
            set({ flashBuy: !get().flashBuy })
          },
          updateWallet(newWallet) {
            set((state) => ({
              wallets: state.wallets.reduce((acc, wallet) => {
                if (wallet.apiKey === newWallet.apiKey) {
                  return [...acc, newWallet]
                }

                return [...acc, wallet]
              }, [] as Wallet[]),
            }))
          },
          deleteWallet(apiKey) {
            set((state) => ({
              wallets: state.wallets.filter((wallet) => wallet.apiKey !== apiKey),
            }))
          },
          setUsername(username) {
            set({ username }, false, `setUsername`)
          },
          setLastSeenTraders(lastSeenTraders) {
            set({ lastSeenTraders }, false, `setLastSeenTraders`)
          },
          cleanupLastSeen() {
            // TODO : find better solution
            const currentTime = Date.now() / 1000

            set((state) => ({
              lastSeenTraders: Object.fromEntries(
                Object.entries(state.lastSeenTraders).filter(([_, timestamp]) => {
                  const dif = currentTime - timestamp

                  return dif <= SEVEN_DAYS_IN_SECONDS
                })
              ),
            }))
          },
          updateCurrency(newCurrency) {
            set({ currency: newCurrency }, false, `updateCurrency (${newCurrency.id})`)
          },
          connect(newAddress) {
            const wallet: Wallet = {
              name: "",
              apiKey: "",
              balance: 103,
              custodial: true,
              address: newAddress,
              createdAt: Date.now(),
            }

            set(
              (state) => ({
                ...state,
                wallet: wallet,
                wallets: [wallet],
              }),
              false,
              `connect(${newAddress})`
            )
          },
          disconnect() {
            set(() => initialState, false, `disconnect`)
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
