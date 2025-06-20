import * as hl from "@nktkas/hyperliquid"

import type {
  IBasicDataFeed,
  ResolutionString,
} from "../../../public/static/charting_library/charting_library"

const transport = new hl.HttpTransport()
const infoClient = new hl.InfoClient({ transport })

const websocketTransport = new hl.WebSocketTransport()
const subscriptionClient = new hl.SubscriptionClient({ transport: websocketTransport })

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

export const datafeed: IBasicDataFeed = {
  onReady: (callback) => {
    callback({
      supported_resolutions: Object.keys(RESOLUTIONS_MAP) as ResolutionString[],
      supports_marks: true,
      supports_timescale_marks: false,
    })
  },
  // eslint-disable-next-line @typescript-eslint/no-misused-promises
  getBars: async (symbolInfo, resolution, periodParams, onHistoryCallback, onErrorCallback) => {
    // const { from, to, firstDataRequest } = periodParams

    // const [poolAddress, quote] = (symbolInfo.ticker ?? symbolInfo.name).split(".")

    // if (!poolAddress || !quote) {
    //   throw new Error("Invalid symbol ticker")
    // }

    console.log("HERE")
    console.log(symbolInfo)

    const hlInterval = RESOLUTIONS_MAP[resolution]

    if (!hlInterval) {
      throw new Error("Invalid resolution")
    }

    try {
      const data = await infoClient.candleSnapshot({
        coin: symbolInfo.name,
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
        { noData: true }
      )
    } catch (error) {
      void onErrorCallback(error instanceof Error ? error.message : "Failed to fetch bars")
    }
  },
  getMarks(symbolInfo, _from, _to, onDataCallback) {
    infoClient
      .userFills({
        // TODO: remove this hardcoded value
        user: "0xD56b405c8BFf74f25D0E36C75418f9eBF0d34B77",
      })
      .then((data) => {
        onDataCallback(
          data
            .filter((entry) => entry.coin === symbolInfo.name)
            .map((entry) => {
              return {
                id: entry.oid,
                time: entry.time / 1000,
                text: entry.side === "B" ? `Open Long at ${entry.px}` : `Open Short at ${entry.px}`,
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
  subscribeBars: async (symbolInfo, resolution, onRealtimeCallback, listenerGuid) => {
    const hlInterval = RESOLUTIONS_MAP[resolution]

    if (!hlInterval) {
      throw new Error("Invalid resolution")
    }

    const sub = await subscriptionClient.candle(
      {
        coin: symbolInfo.name,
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
    onResolve({
      name: symbolName,
      timezone: "America/New_York",
      minmov: 1,
      listed_exchange: "",
      session: "24x7",
      has_intraday: true,
      description: `${symbolName}USD`,
      type: "crypto",
      pricescale: 100,
      ticker: symbolName,
      exchange: "Hyperliquid",
      has_daily: true,
      format: "price",
    })
  },
}
