import { create } from "zustand"
import { devtools } from "zustand/middleware"
import { immer } from "zustand/middleware/immer"

import { WalletPortfolio } from "@shotgun/types/portfolio"
import { SpotTransaction } from "@shotgun/types/spot"
import {
  DevInfo,
  HoldersInfo,
  Pool,
  TokenInfo,
  TokenStats,
  TopTrader,
  TrendingTokenTimeframe,
} from "@shotgun/types/trending"
import handleApiResponse from "@shotgun/utils/api"

import { solanaApiBaseUrl } from "~/constants"
import { env } from "~/env"
import {
  createNewTrader,
  updateHolderWithTransaction,
  updateTokenStatsWithTx,
  updateVolumeInsightsWithTx,
} from "./utils"
import { Event, SpotWatchlist } from "./WebsocketClient"

const TOP_HOLDERS_LIMIT = 20

export type WalletStats = {
  bought: number
  sold: number
  holdings: number
  pnl: number
  roi: number
}

export type VolumeInsights = {
  timeframe: TrendingTokenTimeframe
  statsByTimeframe: TokenStats | null
  stats24h: TokenStats | null
  refetchInterval: NodeJS.Timeout | null
}

interface SpotTradingState {
  currentTokenAddress: string | null

  marks: Event[]

  // TODO: consider starting arrays as empty
  tokenInfo: TokenInfo | null
  realTimeTokenInfo: TokenInfo | null
  volumeInsights: VolumeInsights
  holders: HoldersInfo
  initialHoldersCount: number
  topHolders: TopTrader[] | null
  devInfo: DevInfo | null
  topTraders: TopTrader[] | null
  transactions: SpotTransaction[]
  portfolioData: Record<string, WalletPortfolio> | null

  watchlist: SpotWatchlist

  isInitializing: boolean
  isInitialized: boolean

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
    addMarks: (marks: Event[]) => void
    setCurrentToken: (tokenAddress: string) => void

    initializeStore: (
      tokenAddress: string,
      initialTimeframe?: TrendingTokenTimeframe
    ) => Promise<void>
    resetStore: () => void

    parseInitialData: () => void

    fetchVolumeInsights: (timeframe: TrendingTokenTimeframe) => Promise<void>
    setVolumeInsightsTimeframe: (timeframe: TrendingTokenTimeframe) => Promise<void>
    startVolumeInsightsRefetch: () => void
    stopVolumeInsightsRefetch: () => void

    fetchTokenInfo: () => Promise<void>
    fetchHolders: () => Promise<void>
    fetchTopHolders: () => Promise<void>
    fetchDevInfo: () => Promise<void>
    fetchTopTraders: () => Promise<void>
    fetchTransactions: () => Promise<void>
    fetchPortfolioData: (wallets: string[]) => Promise<void>

    updateTokenPool: (tokenAddress: string, pool: Partial<Pool>) => void
    updateTokenInfo: (tokenAddress: string, data: Partial<TokenInfo>) => void
    updateVolumeInsights: (tokenAddress: string, data: Partial<TokenStats>) => void
    updateHolders: (tokenAddress: string, data: Partial<HoldersInfo>) => void
    updatePrice: (tokenAddress: string, price: number) => void
    updateWatchlist: (watchlist: SpotWatchlist) => void

    addTransaction: (tx: SpotTransaction) => void
    updateTokenInfoWithTx: (tx: SpotTransaction) => void
    updateTopHoldersWithTx: (tx: SpotTransaction) => void
    updateTopTradersWithTx: (tx: SpotTransaction) => void
    updateVolumeInsightsWithTx: (tx: SpotTransaction) => void
    updatePortfolioDataWithTx: (tx: SpotTransaction) => void
  }
}

const initialState: Omit<SpotTradingState, "actions"> = {
  currentTokenAddress: null,
  marks: [],

  tokenInfo: null,
  realTimeTokenInfo: null,

  volumeInsights: {
    timeframe: "24h",
    statsByTimeframe: null,
    stats24h: null,
    refetchInterval: null,
  },

  holders: {
    holders: 0,
    dev_percent: 0,
    insiders_percent: 0,
    top_10_percent: 0,
    snipers_percent: 0,
  },

  initialHoldersCount: 0,
  topHolders: null,
  devInfo: null,
  topTraders: null,
  transactions: [],
  portfolioData: null,

  watchlist: {},

  isInitializing: false,
  isInitialized: false,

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
        initializeStore: async (tokenAddress, initialTimeframe = "24h") => {
          set((state) => {
            state.currentTokenAddress = tokenAddress
            state.volumeInsights.timeframe = initialTimeframe
            state.isInitializing = true
          })

          const tokenDataPromises = [
            get().actions.fetchTokenInfo(),
            get().actions.fetchVolumeInsights(initialTimeframe),
            get().actions.fetchHolders(),
            get().actions.fetchTopHolders(),
            get().actions.fetchDevInfo(),
            get().actions.fetchTopTraders(),
            get().actions.fetchTransactions(),
          ]

          await Promise.allSettled([...tokenDataPromises])

          get().actions.parseInitialData()
          get().actions.startVolumeInsightsRefetch()
        },
        parseInitialData: () => {
          const topHolders = get().topHolders
          const holders = get().holders

          if (topHolders && topHolders.length < TOP_HOLDERS_LIMIT) {
            let filteredHolders = 0

            const updatedTopHolders = topHolders
              .filter((holder) => {
                // Fix Soltracker bug
                const hasRemaining = holder.bought !== holder.sold || holder.remaining !== 0

                if (!holder.tag && !hasRemaining) {
                  filteredHolders++
                  console.log("[FILTERED HOLDER]: ", holder)
                  return false
                }

                return true
              })
              .map((holder) => {
                if (holder.tag) return holder

                const remaining = holder.bought !== holder.sold ? holder.bought - holder.sold : 0

                const remainingPercent = Number(
                  ((remaining / (holder.supply ?? 0)) * 100).toFixed(2)
                )

                return { ...holder, remaining, remaining_percent: remainingPercent }
              })

            // -1 => remove liquidity pool from counter
            const initialHoldersCount = topHolders.length - filteredHolders - 1

            set((state) => {
              state.topHolders = updatedTopHolders
              state.initialHoldersCount = initialHoldersCount
              state.holders.holders = initialHoldersCount
            })
          } else {
            set((state) => {
              state.topHolders = topHolders
              state.initialHoldersCount = holders.holders
            })
          }

          set((state) => {
            state.isInitializing = false
            state.isInitialized = true
          })
        },
        fetchTokenInfo: async () => {
          set((state) => {
            state.isTokenInfoLoading = true
          })

          try {
            const url = new URL(`${solanaApiBaseUrl}/tokens/${get().currentTokenAddress}/info`)
            const res = await fetch(url.toString())

            const redirectTo = res.headers.get("Redirect-To")

            if (redirectTo) {
              window.location.href = window.location.origin + `/trade/spot?token=${redirectTo}`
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
        fetchVolumeInsights: async (timeframe) => {
          set((state) => {
            state.isTokenStatsLoading = true
          })

          try {
            const url = new URL(
              `${solanaApiBaseUrl}/tokens/${get().currentTokenAddress}/stats/${timeframe}`
            )
            const res = await fetch(url.toString())
            const data = await handleApiResponse<TokenStats | null>(res)

            set((state) => {
              state.volumeInsights.statsByTimeframe = data
              state.volumeInsights.timeframe = timeframe

              if (timeframe === "24h") {
                state.volumeInsights.stats24h = data
              }

              state.isTokenStatsLoading = false
            })
          } catch {
            set((state) => {
              state.isTokenStatsLoading = false
            })
          }
        },
        setVolumeInsightsTimeframe: async (timeframe) => {
          const currentTimeframe = get().volumeInsights.timeframe

          if (currentTimeframe === timeframe) return

          set((state) => {
            state.volumeInsights.timeframe = timeframe
          })

          await get().actions.fetchVolumeInsights(timeframe)
        },
        startVolumeInsightsRefetch: () => {
          get().actions.stopVolumeInsightsRefetch()

          const interval = setInterval(() => {
            const currentTimeframe = get().volumeInsights.timeframe
            void get().actions.fetchVolumeInsights(currentTimeframe)
          }, 60000) // 1 minute

          set((state) => {
            state.volumeInsights.refetchInterval = interval
          })
        },
        stopVolumeInsightsRefetch: () => {
          const interval = get().volumeInsights.refetchInterval

          if (!interval) return

          clearInterval(interval)

          set((state) => {
            state.volumeInsights.refetchInterval = null
          })
        },
        fetchHolders: async () => {
          set((state) => {
            state.isHoldersLoading = true
          })

          try {
            const url = new URL(`${solanaApiBaseUrl}/tokens/${get().currentTokenAddress}/holders`)
            const res = await fetch(url.toString())
            const data = await handleApiResponse<HoldersInfo | null>(res)

            set((state) => {
              state.holders = data ?? state.holders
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

            if (tokenInfo && topHolders) {
              topHolders = topHolders.map((holder) => ({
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

            if (tokenInfo && topTraders) {
              topTraders = topTraders.map((holder) => ({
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
            const url = new URL(
              `${solanaApiBaseUrl}/tokens/${get().currentTokenAddress}/trades/main-pool`
            )
            const res = await fetch(url.toString())
            const data = await handleApiResponse<{
              trades: SpotTransaction[]
              cursor: number | null
            } | null>(res)

            set((state) => {
              state.transactions = data?.trades ?? []
              state.isTransactionsLoading = false
            })
          } catch {
            set((state) => {
              state.isTransactionsLoading = false
            })
          }
        },
        fetchPortfolioData: async (wallets: string[]) => {
          set((state) => {
            state.isPortfolioLoading = true
          })

          try {
            const url = new URL(`${solanaApiBaseUrl}/wallet/batch/pnl?skip_cache=true`)
            const res = await fetch(url.toString(), {
              headers: {
                "Content-Type": "application/json",
              },
              method: "POST",
              body: JSON.stringify(wallets),
            })

            const data = await handleApiResponse<{ wallets: Record<string, WalletPortfolio> }>(res)

            set((state) => {
              state.portfolioData = data.wallets
              state.isPortfolioLoading = false
            })
          } catch {
            set((state) => {
              state.isPortfolioLoading = false
            })
          }
        },
        updateTokenPool: (tokenAddress, pool) => {
          if (tokenAddress !== get().currentTokenAddress) return

          set((state) => {
            state.realTimeTokenInfo = state.realTimeTokenInfo
              ? {
                  ...state.realTimeTokenInfo,
                  pool: { ...state.realTimeTokenInfo.pool, ...pool },
                }
              : null
          })
        },
        updateTokenInfo: (tokenAddress, data) => {
          if (tokenAddress !== get().currentTokenAddress) return

          set((state) => {
            state.realTimeTokenInfo = state.realTimeTokenInfo
              ? { ...state.realTimeTokenInfo, ...data }
              : null
          })
        },
        updateVolumeInsights: (tokenAddress, data) => {
          if (tokenAddress !== get().currentTokenAddress) return

          set((state) => {
            state.volumeInsights.statsByTimeframe = state.volumeInsights.statsByTimeframe
              ? {
                  ...state.volumeInsights.statsByTimeframe,
                  ...data,
                }
              : null
          })

          if (get().volumeInsights.timeframe !== "24h") return

          // Update 24h stats if current timeframe is 24h
          set((state) => {
            state.volumeInsights.stats24h = state.volumeInsights.stats24h
              ? { ...state.volumeInsights.stats24h, ...data }
              : null
          })
        },
        updateHolders: (tokenAddress, data) => {
          const currentTokenAddress = get().currentTokenAddress
          const initialHoldersCount = get().initialHoldersCount

          if (initialHoldersCount < TOP_HOLDERS_LIMIT || currentTokenAddress !== tokenAddress)
            return

          set((state) => {
            state.holders = { ...state.holders, ...data }
          })
        },
        updatePrice: (tokenAddress, price) => {
          if (get().currentTokenAddress !== tokenAddress) return

          set((state) => {
            state.realTimeTokenInfo = state.realTimeTokenInfo
              ? { ...state.realTimeTokenInfo, pool: { ...state.realTimeTokenInfo.pool, price } }
              : null
            state.topHolders = state.topHolders
              ? state.topHolders.map((holder) => ({ ...holder, price }))
              : null
          })
        },
        updateTopHoldersWithTx: (tx: SpotTransaction) => {
          const initialHoldersCount = get().initialHoldersCount

          if (initialHoldersCount === 0) {
            throw new Error("initialHoldersCount is 0")
          }

          const topHolders = get().topHolders || []
          const topTraders = get().topTraders || []

          const existingTopHolder = topHolders.find((holder) => holder.address === tx.wallet)
          const existingTopTrader = topTraders.find((trader) => trader.address === tx.wallet)

          if (existingTopHolder || existingTopTrader) {
            let updatedTrader: TopTrader | undefined = undefined

            if (existingTopHolder) {
              updatedTrader = updateHolderWithTransaction(existingTopHolder, tx)
            } else if (existingTopTrader) {
              updatedTrader = updateHolderWithTransaction(existingTopTrader, tx)
            }

            if (updatedTrader?.remaining === 0) {
              set((state) => {
                state.topHolders = topHolders.filter((holder) => holder.address !== tx.wallet)
                state.holders.holders = state.holders.holders - 1
              })
              return
            }

            if (!updatedTrader) return

            set((state) => {
              state.topHolders = topHolders.map((holder) =>
                holder.address === tx.wallet ? updatedTrader : holder
              )
            })

            return
          }

          if (initialHoldersCount > TOP_HOLDERS_LIMIT) return

          const newTopHolder = createNewTrader(tx, get().realTimeTokenInfo, true)

          if (!newTopHolder) return

          console.log("[NEW HOLDER]: ", newTopHolder)

          set((state) => {
            state.topHolders = [...(state.topHolders ?? []), newTopHolder]
            state.holders.holders = state.holders.holders + 1
          })
        },
        updateTopTradersWithTx: (tx: SpotTransaction) => {
          if (!get().topTraders) throw new Error("topTraders is null")

          const topTraders = get().topTraders || []

          const existingTopTrader = topTraders.find((trader) => trader.address === tx.wallet)

          if (existingTopTrader) {
            const updatedTopTrader = updateHolderWithTransaction(existingTopTrader, tx)

            set((state) => {
              state.topTraders = topTraders.map((trader) =>
                trader.address === tx.wallet ? updatedTopTrader : trader
              )
            })
            return
          }

          if (topTraders.length < 100) {
            const newTopTrader = createNewTrader(tx, get().tokenInfo, false)

            if (!newTopTrader) return

            console.log("[NEW TRADER]: ", newTopTrader)

            set((state) => {
              state.topTraders = [...(state.topTraders ?? []), newTopTrader]
            })
          }
        },
        updateVolumeInsightsWithTx: (tx: SpotTransaction) => {
          const volumeInsights = get().volumeInsights

          const { statsByTimeframe, stats24h } = volumeInsights

          if (!statsByTimeframe || !stats24h) return

          const newStatsByTimeframe = updateVolumeInsightsWithTx(statsByTimeframe, tx)

          set((state) => {
            state.volumeInsights.statsByTimeframe = newStatsByTimeframe
          })
        },
        updatePortfolioDataWithTx: (tx: SpotTransaction) => {
          const portfolioData = get().portfolioData
          const currentTokenAddress = get().currentTokenAddress

          if (!portfolioData || !currentTokenAddress) return

          const walletPortfolio = portfolioData[tx.wallet]

          if (!walletPortfolio) return

          const tokenStats = walletPortfolio.tokens[currentTokenAddress]

          const updatedTokenStats = updateTokenStatsWithTx(tx, tokenStats)

          set((state) => {
            if (state.portfolioData?.[tx.wallet]) {
              state.portfolioData[tx.wallet]!.tokens[currentTokenAddress] = updatedTokenStats
            }
          })
        },
        updateTokenInfoWithTx: (tx: SpotTransaction) => {
          const tokenInfo = get().realTimeTokenInfo

          if (!tokenInfo) return

          set((state) => {
            state.realTimeTokenInfo = {
              ...tokenInfo,
              pool: {
                ...tokenInfo.pool,
                price: tx.price_usd,
                market_cap: tx.market_cap_usd,
                volume: tx.volume_usd,
                liquidity:
                  tokenInfo.pool.liquidity + (tx.kind === "buy" ? tx.volume_usd : -tx.volume_usd),
                supply: tokenInfo.pool.supply,
                txns: tokenInfo.pool.txns + 1,
                buys: tokenInfo.pool.buys + (tx.kind === "buy" ? 1 : 0),
                sells: tokenInfo.pool.sells + (tx.kind === "sell" ? 1 : 0),
              },
            }
          })
        },
        addTransaction: (tx) => {
          set((state) => {
            state.transactions = [tx, ...state.transactions]
          })

          get().actions.updateTokenInfoWithTx(tx)
          get().actions.updateTopHoldersWithTx(tx)
          get().actions.updateTopTradersWithTx(tx)
          get().actions.updateVolumeInsightsWithTx(tx)
          get().actions.updatePortfolioDataWithTx(tx)
        },
        updateWatchlist: (watchlist) => {
          set((state) => {
            state.watchlist = { ...state.watchlist, ...watchlist }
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
              const existingMarkIds = new Set(
                state.marks.map((mark) => `${mark.time}-${mark.kind}-${mark.price}-${mark.volume}`)
              )
              const newMarks = marks.filter((mark) => {
                const markId = `${mark.time}-${mark.kind}-${mark.price}-${mark.volume}`
                return !existingMarkIds.has(markId)
              })
              if (newMarks.length > 0) {
                state.marks = [...newMarks, ...state.marks]
              }
            },
            false,
            "addMarks"
          )
        },
        resetStore: () => {
          get().actions.stopVolumeInsightsRefetch()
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

export default useSpotTradingStore
