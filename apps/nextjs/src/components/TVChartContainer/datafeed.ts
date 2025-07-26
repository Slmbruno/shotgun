import * as hl from "@nktkas/hyperliquid"
import { z } from "zod"

import type {
  IBasicDataFeed,
  LibrarySymbolInfo,
  ResolutionString,
  Timezone,
} from "../../../public/static/charting_library/charting_library"
import { infoClient, subscriptionClient } from "~/app/trade/perps/utils"

// resolutions supported by hyperliquid
type HyperliquidResolutions = hl.CandleSnapshotParameters["interval"]

// track subscriptions with a Map to handle multiple symbols/resolutions
const subscriptions = new Map<string, hl.Subscription>()

const RESOLUTIONS_MAP = {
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
  "1M": "1M",
} as Record<ResolutionString, HyperliquidResolutions>

// override charting symbol info to make ticker non optional
type SymbolInfo = LibrarySymbolInfo & {
  ticker: string
}

const SymbolNameSchema = z
  .string()
  .refine(
    (val) => val.includes(":") && val.split(":").length === 2,
    "Symbol name must be in the format 'NAME:ADDRESS'"
  )
  .transform((val) => {
    const [name, userAddress] = val.split(":")
    return { name, userAddress }
  })
  .pipe(
    z.object({
      name: z.string(),
      userAddress: z.string().startsWith("0x", "User address must start with '0x'"),
    })
  )
  .transform((val) => {
    return {
      name: val.name,
      // on zod 4 we could write a template literal and remove this last transform
      userAddress: val.userAddress as `0x${string}`,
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
    const hlInterval = RESOLUTIONS_MAP[resolution]

    if (!hlInterval) {
      throw new Error("Invalid resolution")
    }

    try {
      const data = await infoClient.candleSnapshot({
        coin: symbolInfo.ticker,
        interval: hlInterval,
        startTime: periodParams.from * 1000,
        endTime: periodParams.to * 1000,
      })

      void onHistoryCallback(
        data.map((entry) => {
          return {
            time: entry.t,
            open: Number(entry.o),
            high: Number(entry.h),
            low: Number(entry.l),
            close: Number(entry.c),
            volume: Number(entry.v),
          }
        }),
        { noData: false }
      )
    } catch (error) {
      void onErrorCallback(error instanceof Error ? error.message : "Failed to fetch bars")
    }
  },
  getMarks(symbolInfo, _from, _to, onDataCallback) {
    const parsedSymbol = SymbolNameSchema.parse(symbolInfo.name)

    infoClient
      .userFills({
        user: parsedSymbol.userAddress,
      })
      .then((data) => {
        onDataCallback(
          data
            .filter((entry) => entry.coin === symbolInfo.ticker)
            .map((entry) => {
              return {
                id: entry.oid,
                time: entry.time / 1000,
                text:
                  entry.side === "B"
                    ? `Open Long at ${new Intl.NumberFormat("en-US", {
                        style: "currency",
                        currency: "USD",
                      }).format(Number(entry.px))} with ${entry.sz} ${entry.coin}`
                    : `Open Short at ${new Intl.NumberFormat("en-US", {
                        style: "currency",
                        currency: "USD",
                      }).format(Number(entry.px))} with ${entry.sz} ${entry.coin}`,
                color: entry.side === "B" ? "green" : "red",
                label: entry.side === "B" ? "B" : "S",
                labelFontColor: "white",
                minSize: 20,
              }
            })
        )
      })
      .catch(() => {
        // do nothing
      })
  },
  // eslint-disable-next-line @typescript-eslint/no-misused-promises
  subscribeBars: async (symbolInfo: SymbolInfo, resolution, onRealtimeCallback, listenerGuid) => {
    const hlInterval = RESOLUTIONS_MAP[resolution]

    if (!hlInterval) {
      throw new Error("Invalid resolution")
    }

    const sub = await subscriptionClient.candle(
      {
        coin: symbolInfo.ticker,
        interval: hlInterval,
      },
      (data) => {
        onRealtimeCallback({
          time: data.t,
          open: Number(data.o),
          high: Number(data.h),
          low: Number(data.l),
          close: Number(data.c),
          volume: Number(data.v),
        })
      }
    )

    subscriptions.set(listenerGuid, sub)
  },
  unsubscribeBars(listenerGuid) {
    void subscriptions.get(listenerGuid)?.unsubscribe()
  },
  searchSymbols: () => {
    return
  },
  resolveSymbol: (symbolName, onResolve) => {
    const parsedSymbol = SymbolNameSchema.parse(symbolName)

    onResolve({
      name: symbolName,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone as Timezone,
      minmov: 1,
      listed_exchange: "",
      session: "24x7",
      has_intraday: true,
      description: `${parsedSymbol.name}-USD`,
      type: "crypto",
      pricescale: 100,
      ticker: parsedSymbol.name,
      exchange: "Hyperliquid",
      has_daily: true,
      format: "price",
    } satisfies SymbolInfo)
  },
}
