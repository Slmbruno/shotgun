import * as hl from "@nktkas/hyperliquid"

import type {
  IBasicDataFeed,
  ResolutionString,
} from "../../../public/static/charting_library/charting_library"

const transport = new hl.HttpTransport()
const infoClient = new hl.InfoClient({ transport })

// const websocketTransport = new hl.WebSocketTransport()
// const subscriptionClient = new hl.SubscriptionClient({ transport: websocketTransport })

export const datafeed: IBasicDataFeed = {
  onReady: (callback) => {
    callback({
      supported_resolutions: [
        "1",
        "2",
        "5",
        "15",
        "30",
        "60",
        "120",
        "240",
        "360",
        "720",
        "1D",
        "1W",
        "1M",
      ] as ResolutionString[],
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

    try {
      const data = await infoClient.candleSnapshot({
        coin: symbolInfo.name,
        interval: "1h",
        startTime: Math.floor(Date.now() / 1000) - 3600,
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
  getMarks(symbolInfo, from, to, onDataCallback) {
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
      .catch((error) => {
        console.log(error)
      })
  },
  subscribeBars() {
    return
  },
  unsubscribeBars() {
    return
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
      supported_resolutions: [
        "1",
        "2",
        "5",
        "15",
        "30",
        "60",
        "120",
        "240",
        "360",
        "720",
      ] as ResolutionString[],
      pricescale: 100,
      ticker: symbolName,
      exchange: "Hyperliquid",
      has_daily: true,
      format: "price",
    })
  },
}
