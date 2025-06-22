import * as hl from "@nktkas/hyperliquid"
import { useQuery } from "@tanstack/react-query"

import { Trade, TradeAction, TradeStatus } from "@shotgun/types"
import { PerpsProtocolKeys } from "@shotgun/types/protocols"

import { fetchHyperliquidData } from "./fetchHyperliquidData"
import { fetchTokensMetadata, TokenMetadata } from "./fetchTokensMetadata"

const transport = new hl.HttpTransport()
const infoClient = new hl.InfoClient({ transport })

const useHyperliquidQuery = (apiBaseUrl: string, address: string, protocol: PerpsProtocolKeys) => {
  return useQuery({
    queryKey: ["hyperliquid", address],
    queryFn: async () => {
      const metaAndAssetCtxs = await infoClient.metaAndAssetCtxs()

      const hyperStats = await fetchHyperliquidData(address as `0x${string}`, apiBaseUrl)

      const { closedTrades, topAssets, fills, traderStats } = hyperStats
      const clearingHouseState = await infoClient.clearinghouseState({
        user: address as `0x${string}`,
      })

      const remainingFills: Record<string, hl.Fill[]> = {}

      const trades: Record<string, [Trade, hl.Fill[]]> = closedTrades.reduce(
        (acc, trade) => {
          acc[trade.id] = [trade, []]
          return acc
        },
        {} as Record<string, [Trade, hl.Fill[]]>
      )

      for (const fill of fills) {
        let fillMatched = false

        const fillDir = fill.dir.toLowerCase()

        if (!fillDir.includes("long") && !fillDir.includes("short")) continue

        // we need to cut fills that happen before the oldest trade

        for (const trade of closedTrades) {
          if (!fillMatchesTrade(fill, trade)) continue

          fillMatched = true

          const tradeId = trade.id

          if (!trades[tradeId]) {
            trades[tradeId] = [trade, []]
          } else {
            trades[tradeId][1].push(fill)
          }
        }

        if (!fillMatched) {
          const currentFills = remainingFills[fill.coin]

          if (currentFills) {
            currentFills.push(fill)
          } else {
            remainingFills[fill.coin] = [fill]
          }
        }
      }

      const tokensMetadata = await fetchTokensMetadata(
        apiBaseUrl,
        getAllTokens(trades, clearingHouseState.assetPositions)
      )

      const openOrders = clearingHouseState.assetPositions
        .map((assetPos) => {
          const fills = remainingFills[assetPos.position.coin]

          if (!fills) return null

          const currPriceIdx = metaAndAssetCtxs[0].universe.findIndex(
            (table) => table.name === assetPos.position.coin
          )

          const currPrice = metaAndAssetCtxs[1][currPriceIdx]?.markPx

          return convertHyperLiquidTrade(
            assetPos,
            fills,
            address,
            tokensMetadata,
            currPrice ? Number(currPrice) : null
          )
        })
        .filter((trade) => trade !== null)

      let longs = 0
      let shorts = 0

      closedTrades.forEach((trade) => {
        if (trade.is_long) {
          longs += 1
        } else {
          shorts += 1
        }
      })

      const bias = {
        longPercentage: (longs / closedTrades.length) * 100,
        shortPercentage: (shorts / closedTrades.length) * 100,
      }

      return {
        trades,
        bias,
        topAssets,
        remainingFills,
        closedOrders: closedTrades.sort(
          (a, b) => (b.close_block_time ?? 0) - (a.close_block_time ?? 0) //TODO: check if this is necessary
        ),
        openOrders,
        stats: traderStats,
      }
    },
    enabled: protocol === PerpsProtocolKeys.HYPERLIQUID,
    staleTime: 30000,
    // staleTime: 30000, // 30 seconds
    // gcTime: 5 * 60 * 1000, // 5 minutes
  })
}

export const getTradeFills = (
  trade: Trade,
  trades: Record<string, [Trade, hl.Fill[]]>,
  remainingFills: Record<string, hl.Fill[]>
) => {
  let fills = []

  if (trade.status === TradeStatus.OPEN) {
    const openTrades = remainingFills[trade.index_token.name]
    fills = openTrades?.reverse() ?? []
  } else {
    fills =
      trades[`${trade.index_token.name}_${trade.open_block_time}_${trade.close_block_time}`]?.[1] ??
      []
  }

  return fills.map((fill, index) =>
    convertUserFill(fill, trade, index === fills.length - 1, index === 0)
  )
}

function fillMatchesTrade(fill: hl.Fill, trade: Trade) {
  const fillSide = fill.dir.toLowerCase().includes("long")
  const tradeSide = trade.is_long

  if (fillSide !== tradeSide) return false
  if (fill.coin !== trade.index_token.name) return false
  if (!timestampWithinRange(fill, trade)) return false

  return true
}

function timestampWithinRange(fill: hl.Fill, trade: Trade) {
  const fillTime = Math.floor(fill.time / 1000)
  const startTime = trade.open_block_time ?? 0
  const endTime = trade.close_block_time ?? 0

  return fillTime >= startTime && fillTime <= endTime
}

export function convertUserFill(data: hl.Fill, trade: Trade, isOpen: boolean, isClose: boolean) {
  let isIncrease = false

  if (trade.is_long) {
    isIncrease = data.side === "B"
  } else {
    isIncrease = data.side === "A"
  }

  const tradeAction: TradeAction = {
    wallet_address: trade.wallet_address,
    block_time: Math.floor(data.time / 1000),
    fee: Number(data.fee),
    is_close: isClose,
    protocol: PerpsProtocolKeys.HYPERLIQUID,
    is_open: isOpen,
    price: Number(data.px),
    size_delta: Number(data.sz) * Number(data.px) * (isIncrease ? 1 : -1),
    tx_hash: data.hash,
    type: isIncrease ? "INCREASE" : "DECREASE",

    // Unavailable
    funding: null,
    leverage: null,
    block_number: null,
    average_price: null,
    is_limit_order: null,
    collateral_delta: null,
    collateral_token: null,
  }

  return tradeAction
}

function getAllTokens(
  trades: Record<string, [Trade, hl.Fill[]]>,
  assetPositions: hl.AssetPosition[]
): string[] {
  const coins = new Set<string>()

  Object.entries(trades).forEach(([_, [trade]]) => coins.add(trade.index_token.name))

  assetPositions.forEach((assetPos) => coins.add(assetPos.position.coin))

  return Array.from(coins)
}

function convertHyperLiquidTrade(
  trade: hl.AssetPosition,
  fills: hl.Fill[],
  address: string,
  tokensMetadata: Record<string, TokenMetadata>,
  currPrice: number | null
): Trade {
  const fee = fills.reduce((acc, action) => acc + Number(action.fee), 0)
  const avgPrice = fills.reduce((acc, action) => acc + Number(action.px), 0) / fills.length

  const position = trade.position

  const startTime = Math.floor((fills[0]?.time ?? 0) / 1000)
  const endTime = Math.floor((fills[fills.length - 1]?.time ?? 0) / 1000)

  return {
    id: `${position.coin}_${startTime}_${endTime}`,
    wallet_address: address,
    protocol: PerpsProtocolKeys.HYPERLIQUID,
    average_price: avgPrice,
    order_count: fills.length,
    entry_price: Number(position.entryPx),
    fee,
    funding: Number(position.cumFunding.allTime),
    index_token: {
      denom: position.coin,
      id: position.coin,
      image: tokensMetadata[position.coin]?.image ?? undefined,
      name: tokensMetadata[position.coin]?.name ?? position.coin,
      price: currPrice,
      price_24h_change: 0,
    },
    roi: (Number(position.unrealizedPnl) / Number(position.marginUsed)) * 100,
    is_long: Number(position.szi) > 0,
    leverage: position.leverage.value,
    liquidation_price: position.liquidationPx ? Number(position.liquidationPx) : 0,
    open_block_time: startTime,
    unrealised_pnl: Number(position.unrealizedPnl),
    size: Number(position.szi),
    status: TradeStatus.OPEN,

    // Unavailable
    is_win: null,
    realised_pnl: null,
    close_block_time: null,
    close_block_number: null,
    order_increase_count: null,
    order_decrease_count: null,
    collateral_token: "",
    collateral: null,
    open_block_number: null,
  }
}

export default useHyperliquidQuery
