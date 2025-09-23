import { create } from "zustand"
import { devtools } from "zustand/middleware"
import { immer } from "zustand/middleware/immer"

import { APIWalletTradeWithTokenAddress } from "node_modules/@shotgun/hooks/src/account/useMultipleUserTokenTransactionsQuery"

import { PoolStats, PoolStatsTimeframe, SpotTransaction } from "@shotgun/types/spot"
import {
  DevInfo,
  HoldersInfo,
  Pool,
  TokenFees,
  TokenInfo,
  TopTrader,
} from "@shotgun/types/trending"
import handleApiResponse from "@shotgun/utils/api"

import { solanaApiBaseUrl } from "~/constants"
import { env } from "~/env"
import { createNewTrader, updateHolderWithTransaction } from "./utils"
//import { createNewTrader, updateHolderWithTransaction, updateVolumeInsightsWithTx } from "./utils"
import { Event, SpotWatchlist } from "./WebsocketClient"

const TOP_HOLDERS_LIMIT = 20

export type WalletStats = {
  bought: number
  sold: number
  holdings: number
  pnl: number
  roi: number
}

type PoolVolumeStats = {
  timeframe: PoolStatsTimeframe
  statsByTimeframe: PoolStats | null
}

type WalletAddress = string
type TokenAddress = string

type UserTransactions = Record<
  WalletAddress,
  Record<TokenAddress, APIWalletTradeWithTokenAddress[]>
>

interface SpotTradingState {
  currentTokenAddress: string | null

  marks: Event[]

  // TODO: consider starting arrays as empty
  tokenInfo: TokenInfo | null
  realTimeTokenInfo: TokenInfo | null
  poolVolumeStats: PoolVolumeStats
  holders: HoldersInfo
  initialHoldersCount: number
  topHolders: TopTrader[] | null
  devInfo: DevInfo | null
  topTraders: TopTrader[] | null

  transactions: SpotTransaction[]
  userTransactions: UserTransactions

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
  isWalletBalancesLoading: boolean

  actions: {
    addMarks: (marks: Event[]) => void
    removeMarks: (marks: Event[]) => void
    setCurrentToken: (tokenAddress: string) => void

    initializeStore: (tokenAddress: string) => Promise<void>
    resetStore: () => void

    parseInitialData: () => void

    setVolumeInsightsTimeframe: (timeframe: PoolStatsTimeframe) => void

    fetchTokenInfo: (tokenAddress: string) => Promise<void>
    fetchHolders: (tokenAddress: string) => Promise<void>
    fetchTopHolders: (tokenAddress: string) => Promise<void>
    fetchDevInfo: (tokenAddress: string) => Promise<void>
    fetchTopTraders: (tokenAddress: string) => Promise<void>
    fetchTransactions: (tokenAddress: string) => Promise<void>
    fetchVolumeInsights: (tokenAddress: string) => Promise<void>

    updateTokenPool: (tokenAddress: string, pool: Partial<Pool>) => void
    updateTokenInfo: (tokenAddress: string, data: Partial<TokenInfo>) => void
    updateHolders: (tokenAddress: string, data: Partial<HoldersInfo>) => void
    updatePrice: (tokenAddress: string, price: number) => void
    updateWatchlist: (watchlist: SpotWatchlist) => void

    addUserTransactions: (txs: APIWalletTradeWithTokenAddress[]) => void
    updateTokenFees: (tokenAddress: string, fees: TokenFees) => void
    updateVolumeInsights: (tokenAddress: string, volumeInsights: PoolStats) => void

    addTransaction: (tx: SpotTransaction) => void
    updateTokenInfoWithTx: (tx: SpotTransaction) => void
    updateTopHoldersWithTx: (tx: SpotTransaction) => void
    updateTopTradersWithTx: (tx: SpotTransaction) => void
    updateVolumeInsightsWithTx: (tx: SpotTransaction) => void
  }
}

const initialState: Omit<SpotTradingState, "actions"> = {
  currentTokenAddress: null,
  marks: [],

  tokenInfo: null,
  realTimeTokenInfo: null,

  poolVolumeStats: {
    timeframe: "24h",
    statsByTimeframe: null,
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
  userTransactions: {},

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
  isWalletBalancesLoading: false,
}

const useSpotTradingStore = create<SpotTradingState>()(
  devtools(
    immer((set, get) => ({
      ...initialState,
      actions: {
        initializeStore: async (tokenAddress) => {
          if (!tokenAddress) return

          set((state) => {
            state.currentTokenAddress = tokenAddress
            state.isInitializing = true
          })

          const tokenDataPromises = [
            get().actions.fetchTokenInfo(tokenAddress),
            get().actions.fetchVolumeInsights(tokenAddress),
            get().actions.fetchHolders(tokenAddress),
            get().actions.fetchTopHolders(tokenAddress),
            get().actions.fetchDevInfo(tokenAddress),
            get().actions.fetchTopTraders(tokenAddress),
            get().actions.fetchTransactions(tokenAddress),
          ]

          await Promise.allSettled([...tokenDataPromises])

          get().actions.parseInitialData()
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
                  return false
                }

                return true
              })
              .map((holder) => {
                if (holder.tag) return holder

                const remaining =
                  holder.bought !== holder.sold ? holder.bought - holder.sold : holder.remaining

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
        fetchTokenInfo: async (tokenAddress) => {
          set((state) => {
            state.isTokenInfoLoading = true
          })

          try {
            const url = new URL(`${solanaApiBaseUrl}/tokens/${tokenAddress}/info`)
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
        fetchVolumeInsights: async (tokenAddress) => {
          if (!tokenAddress) return

          set((state) => {
            state.isTokenStatsLoading = true
          })

          try {
            const url = new URL(`${solanaApiBaseUrl}/tokens/${tokenAddress}/stats/main-pool`)
            const res = await fetch(url.toString())
            const data = await handleApiResponse<PoolStats>(res)

            set((state) => {
              state.poolVolumeStats.statsByTimeframe = data

              state.isTokenStatsLoading = false
            })
          } catch {
            set((state) => {
              state.isTokenStatsLoading = false
            })
          }
        },
        setVolumeInsightsTimeframe: (timeframe) => {
          set((state) => {
            state.poolVolumeStats.timeframe = timeframe
          })
        },
        fetchHolders: async (tokenAddress) => {
          set((state) => {
            state.isHoldersLoading = true
          })

          try {
            const url = new URL(`${solanaApiBaseUrl}/tokens/${tokenAddress}/holders`)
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
        fetchTopHolders: async (tokenAddress) => {
          set((state) => {
            state.isTopHoldersLoading = true
          })

          try {
            const url = new URL(`${solanaApiBaseUrl}/tokens/${tokenAddress}/top-holders`)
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
        fetchDevInfo: async (tokenAddress) => {
          set((state) => {
            state.isDevInfoLoading = true
          })

          try {
            const url = new URL(`${solanaApiBaseUrl}/tokens/${tokenAddress}/dev-info`)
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
        fetchTopTraders: async (tokenAddress) => {
          set((state) => {
            state.isTopTradersLoading = true
          })

          try {
            const url = new URL(`${solanaApiBaseUrl}/tokens/${tokenAddress}/top-traders`)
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
        fetchTransactions: async (tokenAddress) => {
          set((state) => {
            state.isTransactionsLoading = true
          })

          try {
            const url = new URL(`${solanaApiBaseUrl}/tokens/${tokenAddress}/trades/main-pool`)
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
        updateTokenFees: (tokenAddress, fees) => {
          if (get().currentTokenAddress !== tokenAddress) return

          set((state) => {
            state.realTimeTokenInfo = state.realTimeTokenInfo
              ? { ...state.realTimeTokenInfo, global_fees: fees }
              : null
          })
        },
        updateVolumeInsights: (tokenAddress, poolStats) => {
          if (get().currentTokenAddress !== tokenAddress) return

          set((state) => {
            state.poolVolumeStats.statsByTimeframe = poolStats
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

            set((state) => {
              state.topTraders = [...(state.topTraders ?? []), newTopTrader]
            })
          }
        },
        updateVolumeInsightsWithTx: (_: SpotTransaction) => {
          return
        },

        updateTokenInfoWithTx: (tx) => {
          const tokenInfo = get().realTimeTokenInfo

          if (!tokenInfo) return

          set((state) => {
            state.realTimeTokenInfo = {
              ...tokenInfo,
              pool: {
                ...tokenInfo.pool,
                price: tx.price.usd,
                market_cap: tx.price.usd * tokenInfo.pool.supply,
                volume: tx.volume.usd,
                liquidity:
                  tokenInfo.pool.liquidity + (tx.kind === "buy" ? tx.volume.usd : -tx.volume.usd),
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
        removeMarks: (marks) => {
          set((state) => {
            state.marks = state.marks.filter(
              (mark) =>
                !marks.find(
                  (m) =>
                    m.time === mark.time &&
                    m.kind === mark.kind &&
                    m.price === mark.price &&
                    m.volume === mark.volume
                )
            )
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
        addUserTransactions: (txs) => {
          set((state) => {
            txs.forEach((tx) => {
              const wallet = tx.wallet
              const token = tx.tokenAddress

              if (!state.userTransactions[wallet]) {
                state.userTransactions[wallet] = {}
              }

              if (!Array.isArray(state.userTransactions[wallet][token])) {
                state.userTransactions[wallet][token] = []
              }

              const existingTxs = state.userTransactions[wallet][token]
              const filteredTxs = existingTxs.filter((existingTx) => existingTx.tx !== tx.tx)

              state.userTransactions[wallet][token] = [...filteredTxs, tx]
            })
          })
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

export default useSpotTradingStore
