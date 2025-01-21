import { toast } from "sonner"
import { create } from "zustand"
import { devtools, persist } from "zustand/middleware"
import { immer } from "zustand/middleware/immer"

import { ChainKeys } from "~/app/traders/[traderAddress]/constants"
import { ProtocolKeys } from "~/constants/protocols"
import { env } from "~/env"
import { CurrencyKeys } from "../types/currencies"

const SEVEN_DAYS_IN_SECONDS = 7 * 24 * 60 * 60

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

  addWallet: (apiKey: string, protocolKey: ProtocolKeys, adress: string, name?: string) => void
  updateWallet: (wallet: Wallet) => void
  deleteWallet: (apiKey: string) => void
}

type ConnectedWallet = {
  address: string
  balance: number
  createdAt: number
} | null

export type Wallet = {
  apiKey: string
  protocolKey: ProtocolKeys
  createdAt: number
  address: string
  name?: string
}

export interface AccountState {
  username: string | null
  wallet: ConnectedWallet
  wallets: Wallet[]
  dateFormat: DateFormat
  flashBuy: boolean // TODO: is this something we want to persist????
  currency: CurrencyInfo
  favorites: { fr: string[]; oi: string[] }
  lastSeenTraders: LastSeen
  actions: Actions
}

const useAccountStore = create<AccountState>()(
  devtools(
    persist(
      immer((set, get) => ({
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
        actions: {
          addWallet(apiKey, protocolKey, address, name) {
            const newWallet = {
              name,
              apiKey,
              protocolKey,
              address,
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
            const wallet = {
              name: "",
              apiKey: "",
              protocolKey: ChainKeys.ARBITRUM,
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
            toast.info("Wallet disconnected")

            set((state) => ({ ...state, wallet: null }), false, `disconnect`)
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
        name: "persist: account",
        partialize: (state) =>
          Object.fromEntries(Object.entries(state).filter(([key]) => !["actions"].includes(key))),
      }
    ),
    {
      name: "Account Store",
      enabled: env.NODE_ENV === "development",
      trace: true,
    }
  )
)

export default useAccountStore
