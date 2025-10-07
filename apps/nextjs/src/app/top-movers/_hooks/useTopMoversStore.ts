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
  resetInitialization: () => void
  updateTokensByTier: (tokens: TopMoverData[], pausedTier?: MarketCapTier | null) => void
  updateTokensInPlace: (tokensByAddress: Record<string, TopMoverData>) => void
  clearTokens: () => void
  decayTokenScores: () => void
  sortTier: (tier: MarketCapTier) => void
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

const DECAY_RATE = 10
const SCORE_FLOOR_MULTIPLIER = 0.5
const LAST_UPDATE_THRESHOLD = 60 * 5 // backend removes stale tokens after 3 minutes, we use 5 minutes here to be safe

function sortTierArray(tokens: TopMoverData[]): TopMoverData[] {
  const sortedTokens = tokens.sort((a, b) => Number(b.score) - Number(a.score))
  const filteredTokens = sortedTokens.filter((token) =>
    token.lastUpdate ? token.lastUpdate > Date.now() / 1000 - LAST_UPDATE_THRESHOLD : false
  )
  return filteredTokens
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
                    token.originalScore = Number(token.score)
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
        resetInitialization: () => {
          set((state) => {
            state.isInitialized = false
          })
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
                originalScore: Number(updatedToken.score),
              }
            })
          })
        },
        updateTokensByTier: (tokens: TopMoverData[], pausedTier?: MarketCapTier | null) => {
          if (tokens.length === 0) return
          set((state) => {
            const tokensByAddress: Record<string, TopMoverData> = {}
            tokens.forEach((token) => {
              tokensByAddress[token.token_address] = token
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

              if (oldTier !== newTier) {
                // Remove from old tier if it exists
                if (oldTier) {
                  state.tokensByTier[oldTier] = state.tokensByTier[oldTier].filter(
                    (t) => t.token_address !== token.token_address
                  )
                }
                state.tokensByTier[newTier].push({
                  ...token,
                  lastUpdate: Math.floor(Date.now() / 1000),
                  originalScore: Number(token.score),
                })
                continue
              }

              const tierIndex = state.tokensByTier[newTier].findIndex(
                (t) => t.token_address === token.token_address
              )
              if (tierIndex === -1) continue
              state.tokensByTier[newTier][tierIndex] = {
                ...token,
                lastUpdate: Math.floor(Date.now() / 1000),
                originalScore: Number(token.score),
              }
            }

            for (const tier of tiers) {
              if (tier === pausedTier) continue
              state.tokensByTier[tier] = sortTierArray(state.tokensByTier[tier])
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
                score: Math.max(
                  Number(token.originalScore) * SCORE_FLOOR_MULTIPLIER,
                  Number(token.score) - DECAY_RATE * secondsElapsed
                ),
                lastUpdate: now,
              }
            })

            for (const tier of tiers) {
              state.tokensByTier[tier] = sortTierArray(state.tokensByTier[tier])
            }
          })
        },
        sortTier: (tier: MarketCapTier) => {
          set((state) => {
            state.tokensByTier[tier] = sortTierArray(state.tokensByTier[tier])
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
