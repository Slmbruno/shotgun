import type {
  IBasicDataFeed,
  LibrarySymbolInfo,
  ResolutionString,
} from "public/static/charting_library/charting_library"
import { z } from "zod"

import { solanaApiBaseUrl } from "~/constants"

type Candle = {
  close: number
  end: number
  high: number
  low: number
  open: number
  start: number
  volume: number
}

type Event = {
  kind: "DEV_BOUGHT" | "DEV_SOLD"
  price: number | null
  time: number
  volume: number | null
}

type ChartData = {
  candles: Candle[]
  events: Event[]
}

// track subscriptions with a Map to handle multiple symbols/resolutions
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

type WebSocketMessage = {
  type: "join" | "leave" | "data"
  room: string
  data: Candle | Event | null
}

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

const websocket = new WebSocket("wss://soltracker.pulsar.finance/ws")
websocket.onopen = () => {
  console.log("connected to websocket")
}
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

      onHistoryCallback(
        data.candles.map((entry) => {
          return {
            time: entry.start * 1000,
            open: entry.open * multiplier,
            high: entry.high * multiplier,
            low: entry.low * multiplier,
            close: entry.close * multiplier,
            volume: entry.volume,
          }
        }),
        { noData: true }
      )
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
              const volume = new Intl.NumberFormat("en-US", {
                style: "currency",
                currency: "USD",
              }).format(Number(entry.volume))

              const price = new Intl.NumberFormat("en-US", {
                style: "currency",
                currency: "USD",
                maximumFractionDigits: 6,
              }).format(Number(entry.price))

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

  subscribeBars: (symbolInfo: SymbolInfo, resolution, onRealtimeCallback) => {
    const parsedSymbol = SymbolNameSchema.parse(symbolInfo.name)
    const interval = RESOLUTIONS_MAP[resolution]

    websocket.send(
      JSON.stringify({
        type: "join",
        room: `candles:${parsedSymbol.tokenAddress}:${interval}`,
      })
    )
    const multiplier = parsedSymbol.marketCap ? parsedSymbol.supply : 1

    websocket.onmessage = (event) => {
      const data = JSON.parse(event.data as string) as WebSocketMessage

      if (data.type === "data" && data.data) {
        if ("start" in data.data) {
          onRealtimeCallback({
            time: data.data.start * 1000,
            open: data.data.open * multiplier,
            high: data.data.high * multiplier,
            low: data.data.low * multiplier,
            close: data.data.close * multiplier,
            volume: data.data.volume,
          })
        }
      }
    }
  },
  unsubscribeBars() {
    websocket.send(JSON.stringify({ type: "leave" }))
  },
  searchSymbols: () => {
    return
  },
  resolveSymbol: (symbolName, onResolve) => {
    const parsedSymbol = SymbolNameSchema.parse(symbolName)

    const pricescale = 10 ** Number(parsedSymbol.token_decimals)

    onResolve({
      name: symbolName,
      timezone: "America/New_York",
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
