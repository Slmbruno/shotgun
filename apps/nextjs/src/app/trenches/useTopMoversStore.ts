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
  updateTokensInPlace: (tokensByAddress: Record<string, TopMoverData>) => void
  clearTokens: () => void
  decayTokenScores: () => void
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
    if (tokens.length === 0) {
      return initialTokensState()
    }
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

const mapTokensByTier = (
  state: TopMoversStoreState,
  updateFn: (token: TopMoverData) => TopMoverData
) => {
  const tiers = Object.keys(state.tokensByTier) as MarketCapTier[]
  if (tiers.length === 0) return
  for (const tier of tiers) {
    if (state.tokensByTier[tier].length === 0) continue
    state.tokensByTier[tier] = state.tokensByTier[tier].map(updateFn)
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
                Object.values(data).forEach((tokens) => {
                  tokens.forEach((token) => {
                    token.lastUpdate = Math.floor(Date.now() / 1000)
                  })
                })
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
        updateTokensInPlace: (tokensByAddress: Record<string, TopMoverData>) => {
          if (Object.keys(tokensByAddress).length === 0) return
          set((state) => {
            mapTokensByTier(state, (token) => {
              const updatedToken = tokensByAddress[token.token_address]
              if (!updatedToken) return token
              return {
                ...updatedToken,
                lastUpdate: Math.floor(Date.now() / 1000),
              }
            })
          })
        },
        updateTokensByTier: (tokens: TopMoverData[]) => {
          if (tokens.length === 0) return
          set((state) => {
            const tokensByAddress: Record<string, TopMoverData> = {}
            tokens.forEach((token) => {
              tokensByAddress[token.token_address] = token
            })

            mapTokensByTier(state, (token) => {
              const updatedToken = tokensByAddress[token.token_address]
              if (!updatedToken) return token
              return {
                ...updatedToken,
                lastUpdate: Math.floor(Date.now() / 1000),
              }
            })

            const allExisting = new Map<string, MarketCapTier>()
            const tiers = Object.keys(state.tokensByTier) as MarketCapTier[]
            for (const tier of tiers) {
              for (const token of state.tokensByTier[tier]) {
                allExisting.set(token.token_address, tier)
              }
            }

            for (const token of tokens) {
              const oldTier = allExisting.get(token.token_address)
              const newTier = getMarketCapTier(token.market_cap)

              if (!oldTier || oldTier === newTier) continue

              state.tokensByTier[oldTier] = state.tokensByTier[oldTier].filter(
                (t) => t.token_address !== token.token_address
              )
            }

            for (const token of tokens) {
              const oldTier = allExisting.get(token.token_address)
              const newTier = getMarketCapTier(token.market_cap)

              if (oldTier && oldTier === newTier) continue

              const existsInNewTier = state.tokensByTier[newTier].some(
                (t) => t.token_address === token.token_address
              )

              if (existsInNewTier) continue

              state.tokensByTier[newTier].push({
                ...token,
                lastUpdate: Math.floor(Date.now() / 1000),
              })
            }

            for (const tier of tiers) {
              state.tokensByTier[tier] = state.tokensByTier[tier]
                .sort((a, b) => (b.score || 0) - (a.score || 0))
                .slice(0, 50)
            }
          })
        },
        decayTokenScores: () => {
          set((state) => {
            const tiers = Object.keys(state.tokensByTier) as MarketCapTier[]
            if (tiers.length === 0) return
            const now = Math.floor(Date.now() / 1000)

            mapTokensByTier(state, (token) => {
              if (!token.lastUpdate) token.lastUpdate = now
              const secondsElapsed = now - token.lastUpdate
              if (secondsElapsed <= 0) return token
              return {
                ...token,
                score: Math.max(0, (token.score || 0) - 10 * secondsElapsed),
                lastUpdate: now,
              }
            })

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
