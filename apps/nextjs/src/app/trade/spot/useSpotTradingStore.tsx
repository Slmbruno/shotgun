import { create } from "zustand"
import { devtools } from "zustand/middleware"
import { immer } from "zustand/middleware/immer"

import { SpotTransaction } from "@shotgun/types/spot"
import {
  DevTokenInfo,
  HoldersInfo,
  TokenInfo,
  TokenStats,
  TopTrader,
  TrendingTokenTimeframe,
} from "@shotgun/types/trending"
import handleApiResponse from "@shotgun/utils/api"

import { solanaApiBaseUrl } from "~/constants"
import { env } from "~/env"
import { Event, SpotWatchlist } from "./WebsocketClient"

export type DevInfo = {
  total: number
  migrated: number
  tokens: DevTokenInfo[]
}

export type WalletStats = {
  bought: number
  sold: number
  holdings: number
  pnl: number
  roi: number
}

interface SpotTradingState {
  currentTokenAddress: string | null

  marks: Event[]

  tokenInfo: TokenInfo | null
  realTimeTokenInfo: TokenInfo | null
  tokenStats: TokenStats | null
  holders: HoldersInfo | null
  topHolders: TopTrader[] | null
  devInfo: DevInfo | null
  topTraders: TopTrader[] | null
  transactions: SpotTransaction[]

  watchlist: SpotWatchlist

  isTokenInfoLoading: boolean
  isTokenStatsLoading: boolean
  isHoldersLoading: boolean
  isTopHoldersLoading: boolean
  isDevInfoLoading: boolean
  isTopTradersLoading: boolean
  isTransactionsLoading: boolean
  isPortfolioLoading: boolean
  isWalletBalancesLoading: boolean

  actions: {
    setCurrentToken: (tokenAddress: string) => void
    addMarks: (marks: Event[]) => void
    initializeStore: (tokenAddress: string) => Promise<void>

    fetchTokenInfo: () => Promise<void>
    fetchTokenStats: (timeframe: TrendingTokenTimeframe) => Promise<void>
    fetchHolders: () => Promise<void>
    fetchTopHolders: () => Promise<void>
    fetchDevInfo: () => Promise<void>
    fetchTopTraders: () => Promise<void>
    fetchTransactions: () => Promise<void>

    updateTokenInfo: (tokenAddress: string, data: Partial<TokenInfo>) => void
    updateTokenStats: (tokenAddress: string, data: Partial<TokenStats>) => void
    updateHolders: (tokenAddress: string, data: Partial<HoldersInfo>) => void
    updatePrice: (tokenAddress: string, price: number) => void
    addTransaction: (transaction: SpotTransaction) => void
    updateWatchlist: (watchlist: SpotWatchlist) => void

    resetStore: () => void
  }
}

const initialState: Omit<SpotTradingState, "actions"> = {
  currentTokenAddress: null,
  marks: [],

  tokenInfo: null,
  realTimeTokenInfo: null,

  tokenStats: null,
  holders: null,
  topHolders: null,
  devInfo: null,
  topTraders: null,
  transactions: [],

  watchlist: {},

  isTokenInfoLoading: false,
  isTokenStatsLoading: false,
  isHoldersLoading: false,
  isTopHoldersLoading: false,
  isDevInfoLoading: false,
  isTopTradersLoading: false,
  isTransactionsLoading: false,
  isPortfolioLoading: false,
  isWalletBalancesLoading: false,
}

const useSpotTradingStore = create<SpotTradingState>()(
  devtools(
    immer((set, get) => ({
      ...initialState,
      actions: {
        initializeStore: async (tokenAddress) => {
          set((state) => {
            state.currentTokenAddress = tokenAddress
          })

          const tokenDataPromises = [
            get().actions.fetchTokenInfo(),
            get().actions.fetchHolders(),
            get().actions.fetchTopHolders(),
            get().actions.fetchDevInfo(),
            get().actions.fetchTopTraders(),
            get().actions.fetchTransactions(),
          ]

          await Promise.allSettled([...tokenDataPromises])
        },
        fetchTokenInfo: async () => {
          set((state) => {
            state.isTokenInfoLoading = true
          })

          try {
            const url = new URL(`${solanaApiBaseUrl}/tokens/${get().currentTokenAddress}/info`)
            const res = await fetch(url.toString())

            // Check for redirect in response headers
            const redirectTo = res.headers.get("Redirect-To")

            if (redirectTo) {
              console.log("Redirect detected:", redirectTo)
              // Handle redirect logic here
              window.location.href = window.location.origin + `trade/spot?${redirectTo}`
            }

            const data = await handleApiResponse(res)

            set((state) => {
              state.tokenInfo = data as TokenInfo
              state.realTimeTokenInfo = data as TokenInfo
              state.isTokenInfoLoading = false
            })
          } catch {
            set((state) => {
              state.isTokenInfoLoading = false
            })
          }
        },
        fetchTokenStats: async (timeframe) => {
          set((state) => {
            state.isTokenStatsLoading = true
          })

          try {
            const url = new URL(
              `${solanaApiBaseUrl}/tokens/${get().currentTokenAddress}/stats/${timeframe}`
            )
            const res = await fetch(url.toString())
            const data = await handleApiResponse(res)

            set((state) => {
              state.tokenStats = data as TokenStats
              state.isTokenStatsLoading = false
            })
          } catch {
            set((state) => {
              state.isTokenStatsLoading = false
            })
          }
        },
        fetchHolders: async () => {
          set((state) => {
            state.isHoldersLoading = true
          })

          try {
            const url = new URL(`${solanaApiBaseUrl}/tokens/${get().currentTokenAddress}/holders`)
            const res = await fetch(url.toString())
            const data = await handleApiResponse(res)

            set((state) => {
              state.holders = data as HoldersInfo
              state.isHoldersLoading = false
            })
          } catch {
            set((state) => {
              state.isHoldersLoading = false
            })
          }
        },
        fetchTopHolders: async () => {
          set((state) => {
            state.isTopHoldersLoading = true
          })

          try {
            const url = new URL(
              `${solanaApiBaseUrl}/tokens/${get().currentTokenAddress}/top-holders`
            )
            const res = await fetch(url.toString())
            const data = await handleApiResponse(res)

            let topHolders = data as TopTrader[] | null

            const tokenInfo = get().realTimeTokenInfo

            if (tokenInfo) {
              topHolders = (data as TopTrader[]).map((holder) => ({
                ...holder,
                price: tokenInfo.pool.price,
                supply: tokenInfo.pool.supply,
              }))
            }

            set((state) => {
              state.topHolders = topHolders
              state.isTopHoldersLoading = false
            })
          } catch {
            set((state) => {
              state.isTopHoldersLoading = false
            })
          }
        },
        fetchDevInfo: async () => {
          set((state) => {
            state.isDevInfoLoading = true
          })

          try {
            const url = new URL(`${solanaApiBaseUrl}/tokens/${get().currentTokenAddress}/dev-info`)
            const res = await fetch(url.toString())
            const data = await handleApiResponse(res)

            set((state) => {
              state.devInfo = data as DevInfo
              state.isDevInfoLoading = false
            })
          } catch {
            set((state) => {
              state.isDevInfoLoading = false
            })
          }
        },
        fetchTopTraders: async () => {
          set((state) => {
            state.isTopTradersLoading = true
          })

          try {
            const url = new URL(
              `${solanaApiBaseUrl}/tokens/${get().currentTokenAddress}/top-traders`
            )
            const res = await fetch(url.toString())
            const data = await handleApiResponse(res)

            let topTraders = data as TopTrader[] | null

            const tokenInfo = get().tokenInfo

            if (tokenInfo) {
              topTraders = (data as TopTrader[]).map((holder) => ({
                ...holder,
                price: tokenInfo.pool.price,
                supply: tokenInfo.pool.supply,
              }))
            }

            set((state) => {
              state.topTraders = topTraders
              state.isTopTradersLoading = false
            })
          } catch {
            set((state) => {
              state.isTopTradersLoading = false
            })
          }
        },
        fetchTransactions: async () => {
          set((state) => {
            state.isTransactionsLoading = true
          })

          try {
            const url = new URL(`${solanaApiBaseUrl}/tokens/${get().currentTokenAddress}/trades`)
            const res = await fetch(url.toString())
            const data = await handleApiResponse(res)

            set((state) => {
              state.transactions = data as SpotTransaction[]
              state.isTransactionsLoading = false
            })
          } catch {
            set((state) => {
              state.isTransactionsLoading = false
            })
          }
        },
        updateTokenInfo: (tokenAddress, data) => {
          set((state) => {
            if (state.currentTokenAddress === tokenAddress && state.realTimeTokenInfo) {
              state.realTimeTokenInfo = { ...state.realTimeTokenInfo, ...data }
            }
          })
        },
        updateTokenStats: (tokenAddress, data) => {
          set((state) => {
            if (state.currentTokenAddress === tokenAddress && state.tokenStats) {
              state.tokenStats = { ...state.tokenStats, ...data }
            }
          })
        },
        updateHolders: (tokenAddress, data) => {
          set((state) => {
            if (state.currentTokenAddress === tokenAddress && state.holders) {
              state.holders = { ...state.holders, ...data }
            }
          })
        },
        updatePrice: (tokenAddress, price) => {
          set((state) => {
            if (state.currentTokenAddress === tokenAddress && state.realTimeTokenInfo) {
              state.realTimeTokenInfo.pool.price = price
            }

            if (state.topHolders) {
              state.topHolders = state.topHolders.map((holder) => ({ ...holder, price }))
            }
          })
        },
        addTransaction: (transaction) => {
          set((state) => {
            state.transactions = [transaction, ...state.transactions].slice(0, 50)
          })
          const topHolders = get().topHolders

          if (topHolders) {
            const topHolder = topHolders.find((holder) => holder.address === transaction.wallet)

            if (topHolder) {
              const updatedTopHolder = updateHolderWithTransaction(topHolder, transaction)

              set((state) => {
                state.topHolders = topHolders.map((holder) =>
                  holder.address === transaction.wallet ? updatedTopHolder : holder
                )
              })
            }
          }

          const topTraders = get().topTraders

          if (topTraders) {
            const topTrader = topTraders.find((trader) => trader.address === transaction.wallet)

            if (topTrader) {
              const updatedTopTrader = updateHolderWithTransaction(topTrader, transaction)

              set((state) => {
                state.topTraders = topTraders.map((trader) =>
                  trader.address === transaction.wallet ? updatedTopTrader : trader
                )
              })
            }
          }
        },
        updateWatchlist: (watchlist) => {
          set((state) => {
            state.watchlist = watchlist
          })
        },
        setCurrentToken: (tokenAddress) => {
          set((state) => {
            state.currentTokenAddress = tokenAddress
          })
        },
        addMarks: (marks) => {
          set(
            (state) => {
              state.marks = [...marks, ...state.marks]
            },
            false,
            "addMarks"
          )
        },
        resetStore: () => {
          set(initialState)
        },
      },
    })),
    {
      name: "spot-trading-store",
      enabled: env.NODE_ENV === "development",
      trace: true,
    }
  )
)

function updateHolderWithTransaction<T extends TopTrader>(
  holder: T,
  transaction: SpotTransaction
): T {
  const newRemaining = holder.remaining + transaction.amount
  const newRemainingPercent = (newRemaining / (holder.supply ?? 0)) * 100

  if (transaction.kind === "buy") {
    const newPnl = holder.pnl + transaction.volume_usd
    const newRoi = (newPnl / holder.bought_usd) * 100

    return {
      ...holder,
      bought: holder.bought + transaction.amount,
      bought_usd: holder.bought_usd + transaction.volume_usd,
      txns: holder.txns + 1,
      buys: holder.buys + 1,
      pnl: newPnl,
      roi: newRoi,
      remaining: newRemaining,
      remaining_percent: newRemainingPercent,
    }
  }

  const newPnl = holder.pnl - transaction.volume_usd
  const newRoi = (newPnl / holder.bought_usd) * 100

  return {
    ...holder,
    sold: holder.sold + transaction.amount,
    sold_usd: holder.sold_usd + transaction.volume_usd,
    txns: holder.txns + 1,
    sells: holder.sells + 1,
    pnl: newPnl,
    roi: newRoi,
    remaining: newRemaining,
    remaining_percent: newRemainingPercent,
  }
}

export default useSpotTradingStore
