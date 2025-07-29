import type {
  IBasicDataFeed,
  LibrarySymbolInfo,
  ResolutionString,
  Timezone,
} from "public/static/charting_library/charting_library"
import { z } from "zod"

import { formatValueWithPrecision } from "@shotgun/utils/format"

import type { Candle, Event, SpotSubscription } from "~/app/trade/spot/WebsocketClient"
import { subscriptionClient } from "~/app/trade/spot/WebsocketClient"
import { solanaApiBaseUrl } from "~/constants"

type ChartData = {
  candles: Candle[]
  events: Event[]
}

type CandleData = {
  time: number
  open: number
  high: number
  low: number
  close: number
  volume: number
}

// track subscriptions with a Map to handle multiple symbols/resolutions
const subscriptions = new Map<string, SpotSubscription>()
// track last candle for each subscription to handle race conditions
const lastCandles = new Map<string, CandleData>()

type SHOTGUN_RESOLUTIONS =
  | "1s"
  | "5s"
  | "15s"
  | "1m"
  | "3m"
  | "5m"
  | "15m"
  | "30m"
  | "1h"
  | "2h"
  | "4h"
  | "6h"
  | "8h"
  | "12h"
  | "1d"
  | "3d"
  | "1w"
  | "1mn"

const RESOLUTIONS_MAP = {
  "1S": "1s",
  "5S": "5s",
  "15S": "15s",
  "1": "1m",
  "3": "3m",
  "5": "5m",
  "15": "15m",
  "30": "30m",
  "60": "1h",
  "120": "2h",
  "240": "4h",
  "480": "8h",
  "720": "12h",
  "1D": "1d",
  "3D": "3d",
  "1W": "1w",
  "1M": "1mn",
} as Record<ResolutionString, SHOTGUN_RESOLUTIONS>

// override charting symbol info to make ticker non optional
type SymbolInfo = LibrarySymbolInfo & {
  ticker: string
}

export const SymbolNameSchema = z
  .string()
  .refine(
    (val) => val.includes(":") && val.split(":").length === 5,
    "Symbol name must be in the format 'NAME:TOKEN_ADDRESS:TOKEN_DECIMALS:MCAP_BOOLEAN:SUPPLY_NUMBER'"
  )
  .transform((val) => {
    const [name, tokenAddress, token_decimals, marketCap, supply] = val.split(":")
    return {
      name,
      tokenAddress,
      token_decimals,
      marketCap: marketCap === "true",
      supply: Number(supply),
    }
  })
  .pipe(
    z.object({
      name: z.string(),
      tokenAddress: z.string(),
      token_decimals: z.string(),
      marketCap: z.boolean(),
      supply: z.number(),
    })
  )
  .transform((val) => {
    return {
      name: val.name,
      // on zod 4 we could write a template literal and remove this last transform
      tokenAddress: val.tokenAddress,
      token_decimals: val.token_decimals,
      marketCap: val.marketCap,
      supply: val.supply,
    }
  })

export const datafeed: IBasicDataFeed = {
  onReady: (callback) => {
    callback({
      supported_resolutions: Object.keys(RESOLUTIONS_MAP) as ResolutionString[],
      supports_marks: true,
      supports_timescale_marks: false,
    })
  },
  // eslint-disable-next-line @typescript-eslint/no-misused-promises
  getBars: async (
    symbolInfo: SymbolInfo,
    resolution,
    periodParams,
    onHistoryCallback,
    onErrorCallback
  ) => {
    const parsedSymbol = SymbolNameSchema.parse(symbolInfo.name)

    try {
      const url = new URL(`${solanaApiBaseUrl}/tokens/${parsedSymbol.tokenAddress}/chart`)
      const interval = RESOLUTIONS_MAP[resolution]

      if (!interval) throw new Error("Invalid resolution")

      if (periodParams.firstDataRequest) {
        url.searchParams.set("interval", interval)
      } else {
        url.searchParams.set("interval", interval)
        url.searchParams.set("time_from", periodParams.from.toFixed(0))
        url.searchParams.set("time_to", periodParams.to.toFixed(0))
      }

      const data = (await fetch(url.toString()).then((res) => res.json())) as ChartData

      const multiplier = parsedSymbol.marketCap ? parsedSymbol.supply : 1

      const candleData = data.candles.map((entry): CandleData => {
        return {
          time: entry.start * 1000,
          open: entry.open * multiplier,
          high: entry.high * multiplier,
          low: entry.low * multiplier,
          close: entry.close * multiplier,
          volume: entry.volume,
        }
      })

      onHistoryCallback(candleData, { noData: true })

      if (candleData.length > 0) {
        const lastCandle = candleData[candleData.length - 1]!
        const key = `${parsedSymbol.tokenAddress}:${RESOLUTIONS_MAP[resolution]}`
        lastCandles.set(key, lastCandle)
      }
    } catch (error) {
      void onErrorCallback(error instanceof Error ? error.message : "Failed to fetch bars")
    }
  },
  // eslint-disable-next-line @typescript-eslint/no-misused-promises
  getMarks: async (symbolInfo, from, to, onDataCallback, resolution) => {
    const parsedSymbol = SymbolNameSchema.parse(symbolInfo.name)

    try {
      const url = new URL(`${solanaApiBaseUrl}/tokens/${parsedSymbol.tokenAddress}/chart`)

      const interval = RESOLUTIONS_MAP[resolution]

      if (!interval) throw new Error("Invalid resolution")

      url.searchParams.set("interval", interval)
      url.searchParams.set("time_from", from.toFixed(0))
      url.searchParams.set("time_to", to.toFixed(0))

      await fetch(url.toString())
        .then((res) => res.json())
        .then((data) => data as ChartData)
        .then((data) => {
          onDataCallback(
            data.events.map((entry) => {
              const volume = "$" + formatValueWithPrecision(Number(entry.volume), 2)
              const price = "$" + formatValueWithPrecision(Number(entry.price), 2)

              return {
                id: entry.time + entry.kind + entry.price + entry.volume,
                time: entry.time,
                text:
                  entry.kind === "DEV_BOUGHT"
                    ? `Dev Bought ${volume} at ${price}`
                    : `Dev Sold ${volume} at ${price}`,
                color: entry.kind === "DEV_BOUGHT" ? "green" : "red",
                label: entry.kind === "DEV_BOUGHT" ? "DB" : "DS",
                labelFontColor: "white",
                minSize: 24,
              }
            })
          )
        })
    } catch (e) {
      void console.log(e)
    }
  },

  subscribeBars: (symbolInfo: SymbolInfo, resolution, onRealtimeCallback, listenerGuid) => {
    const parsedSymbol = SymbolNameSchema.parse(symbolInfo.name)
    const interval = RESOLUTIONS_MAP[resolution]
    const multiplier = parsedSymbol.marketCap ? parsedSymbol.supply : 1

    const sendAndStoreCandle = (candle: CandleData) => {
      onRealtimeCallback(candle)
      const key = `${parsedSymbol.tokenAddress}:${interval}`
      lastCandles.set(key, candle)
    }

    const lastCandleNeedsCorrection = (
      lastCandle: CandleData | undefined,
      newCandle: CandleData
    ): boolean => {
      if (!lastCandle) return false
      if (newCandle.time === lastCandle.time) return false
      if (lastCandle.close === newCandle.open) return false

      return true
    }

    const subscription = subscriptionClient.candle(
      `candles:${parsedSymbol.tokenAddress}:${interval}`,
      (data) => {
        if ("start" in data) {
          const newCandle: CandleData = {
            time: data.start * 1000,
            open: data.open * multiplier,
            high: data.high * multiplier,
            low: data.low * multiplier,
            close: data.close * multiplier,
            volume: data.volume,
          }

          const key = `${parsedSymbol.tokenAddress}:${interval}`
          const lastCandle = lastCandles.get(key)

          // in case we are updating an older candle, avoids error time violation from lib
          if (lastCandle && newCandle.time < lastCandle.time) return

          if (lastCandleNeedsCorrection(lastCandle, newCandle)) {
            const correctedLastCandle: CandleData = {
              ...lastCandle!,
              close: newCandle.open,
              high: Math.max(lastCandle!.high, newCandle.open),
              low: Math.min(lastCandle!.low, newCandle.open),
            }
            sendAndStoreCandle(correctedLastCandle)
          }

          sendAndStoreCandle(newCandle)
        }
      }
    )

    subscriptions.set(listenerGuid, subscription)
  },
  unsubscribeBars: (listenerGuid: string) => {
    void subscriptions.get(listenerGuid)?.unsubscribe()
    subscriptions.delete(listenerGuid)
  },
  searchSymbols: () => {
    return
  },
  resolveSymbol: (symbolName, onResolve) => {
    const parsedSymbol = SymbolNameSchema.parse(symbolName)

    const pricescale = 10 ** Number(parsedSymbol.token_decimals)

    onResolve({
      name: symbolName,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone as Timezone,
      minmov: 1,
      listed_exchange: "",
      session: "24x7",
      has_intraday: true,
      description: `${parsedSymbol.name} / USDC`,
      type: "crypto",
      pricescale,
      ticker: parsedSymbol.name,
      exchange: "Solana",
      has_daily: true,
      format: "price",
      has_seconds: true,
    } satisfies SymbolInfo)
  },
}
