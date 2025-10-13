import { create } from "zustand"
import { devtools, persist } from "zustand/middleware"
import { immer } from "zustand/middleware/immer"

import updateDeep from "@shotgun/utils/updateDeep"

type WatchlistToken = {
  address: string
  denom: string
  poolAddress: string
}

type WatchlistPriceData = {
  price: number
  price_change: number
}

type WatchlistState = {
  tokens: WatchlistToken[]
  priceData: Record<string, WatchlistPriceData>
  actions: {
    addToken: (token: WatchlistToken, apiBaseUrl: string) => Promise<void>
    removeToken: (tokenAddress: string) => void
    updatePrice: (tokenAddress: string, priceData: Partial<WatchlistPriceData>) => void
  }
}

const useWatchlistStore = create<WatchlistState>()(
  devtools(
    persist(
      immer((set) => ({
        tokens: [],
        priceData: {},
        actions: {
          addToken: async (token, apiBaseUrl) => {
            set((state) => {
              state.tokens.push(token)
            })

            try {
              const res = await fetch(
                `${apiBaseUrl}/tokens/${token.address}/price?price_change=true`
              )
              const data = (await res.json()) as {
                price: number
                price_change_24h: number
              }

              set((state) => {
                state.priceData[token.address] = {
                  price: data.price,
                  price_change: data.price_change_24h,
                }
              })
            } catch (error) {
              console.error("Failed to fetch initial price for token:", error)
            }
          },
          removeToken: (tokenAddress) => {
            set((state) => {
              state.tokens = state.tokens.filter((t) => t.address !== tokenAddress)
            })
          },
          updatePrice: (tokenAddress, priceData) => {
            set((state) => {
              state.priceData[tokenAddress] = updateDeep(state.priceData[tokenAddress], priceData)
            })
          },
        },
      })),
      {
        name: "shotgun-watchlist",
        partialize: (state) => ({ tokens: state.tokens }),
      }
    ),
    {
      name: "shotgun-watchlist",
      trace: true,
    }
  )
)

export default useWatchlistStore
