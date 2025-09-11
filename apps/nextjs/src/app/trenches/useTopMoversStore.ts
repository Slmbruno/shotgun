import { create } from "zustand"
import { devtools } from "zustand/middleware"
import { immer } from "zustand/middleware/immer"

import { MarketCapTier, TokensByTier, TopMoverData } from "@shotgun/types/top-movers"

import { getMarketCapTier } from "~/app/trenches/utils"
import { trenchesApiBaseUrl } from "~/constants"

export const initialTokensState = (): TokensByTier => ({
  [MarketCapTier.SMALL]: [],
  [MarketCapTier.MEDIUM]: [],
  [MarketCapTier.LARGE]: [],
})

interface Actions {
  initializeStore: () => Promise<void>
  updateTokensByTier: (tokens: TopMoverData[]) => void
  clearTokens: () => void
}

export interface TopMoversStoreState {
  tokensByTier: TokensByTier
  isLoading: boolean
  error: string | null
  isInitialized: boolean
  isInitializing: boolean
  actions: Actions
}

const initialState: Omit<
  TopMoversStoreState,
  "actions" | "isLoading" | "error" | "isInitialized" | "isInitializing"
> = {
  tokensByTier: initialTokensState(),
}
const fetchInitialData = async (): Promise<TokensByTier | null> => {
  try {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    }

    const response = await fetch(`${trenchesApiBaseUrl}/tokens/leaderboard`, {
      method: "GET",
      headers,
    })

    if (!response.ok) {
      throw new Error(`Failed to fetch top movers: ${response.status}`)
    }

    const tokens = (await response.json()) as TopMoverData[]
    const tokensByTier: TokensByTier = initialTokensState()
    for (const token of tokens) {
      const tier = getMarketCapTier(token.market_cap)
      tokensByTier[tier].push(token)
    }
    return tokensByTier
  } catch (error) {
    console.error("Error fetching initial top movers data:", error)
    return null
  }
}

const useTopMoversStore = create<TopMoversStoreState>()(
  devtools(
    immer((set, get) => ({
      ...initialState,
      isLoading: false,
      error: null,
      isInitialized: false,
      isInitializing: false,
      actions: {
        initializeStore: async () => {
          const currentState = get()

          if (currentState.isInitialized || currentState.isInitializing) {
            return
          }

          set((state) => {
            state.isInitializing = true
            state.isLoading = true
            state.error = null
          })

          try {
            const data = await fetchInitialData()

            set((state) => {
              if (data) {
                state.tokensByTier = data
              }
              state.isInitialized = true
              state.isInitializing = false
              state.isLoading = false
            })
          } catch (error) {
            set((state) => {
              state.error = error instanceof Error ? error.message : "Failed to initialize"
              state.isInitializing = false
              state.isLoading = false
              state.isInitialized = true // Still mark as initialized even if failed
            })
          }
        },
        updateTokensByTier: (tokens: TopMoverData[]) => {
          set((state) => {
            const allExisting = new Map<string, MarketCapTier>()
            const tiers = Object.keys(state.tokensByTier) as MarketCapTier[]
            for (const tier of tiers) {
              for (const token of state.tokensByTier[tier]) {
                allExisting.set(token.token_address, tier)
              }
            }

            for (const token of tokens) {
              const oldTier = allExisting.get(token.token_address)
              if (!oldTier) continue
              state.tokensByTier[oldTier] = state.tokensByTier[oldTier].filter(
                (t) => t.token_address !== token.token_address
              )
            }

            for (const token of tokens) {
              const newTier = getMarketCapTier(token.market_cap)
              const tierTokens = state.tokensByTier[newTier]
              const idx = tierTokens.findIndex((t) => t.token_address === token.token_address)
              if (idx !== -1) {
                tierTokens[idx] = token
              } else {
                tierTokens.push(token)
              }
              state.tokensByTier[newTier] = tierTokens
            }

            for (const tier of tiers) {
              state.tokensByTier[tier] = state.tokensByTier[tier]
                .sort((a, b) => (b.score || 0) - (a.score || 0))
                .slice(0, 50)
            }
          })
        },

        clearTokens: () => {
          set((state) => {
            state.tokensByTier = initialTokensState()
          })
        },
      },
    })),
    { name: "top-movers-store" }
  )
)

export default useTopMoversStore
