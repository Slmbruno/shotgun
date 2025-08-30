import { useEffect, useMemo, useRef, useState } from "react"
import { useTheme } from "next-themes"

import { useDateFormatter } from "@shotgun/hooks"
import { usePaginatedUserTokenTransactions } from "@shotgun/hooks/account"
import { TIMEZONE_STORAGE_KEY } from "node_modules/@shotgun/hooks/src/useDateFormatter"

import useWalletDataClient from "~/app/trade/spot/_components/useWalletData"

import { UserTradeForChart } from "@shotgun/types/account"
import { TokenInfo } from "@shotgun/types/trending"
import { formatValueWithPrecision } from "@shotgun/utils/format"
import { useAccountStore } from "@shotgun/zustand"
import useSettingsStore from "@shotgun/zustand/useSettingsStore"

import type {
  Bar,
  ChartingLibraryFeatureset,
  ChartingLibraryWidgetOptions,
  IBasicDataFeed,
  IChartingLibraryWidget,
  LibrarySymbolInfo,
  Mark,
  ResolutionString,
  Timezone,
  TimezoneId,
} from "../../../../../public/static/charting_library/charting_library"
import type { Event, SpotSubscription } from "~/app/trade/spot/WebsocketClient"
import { Candle } from "~/app/trade/spot/CandleBuilder"
import useSpotTradingStore from "~/app/trade/spot/useSpotTradingStore"
import { SHOTGUN_RESOLUTIONS } from "~/app/trade/spot/utils"
import { subscriptionClient } from "~/app/trade/spot/WebsocketClient"
import { solanaApiBaseUrl } from "~/constants"
import { useIsDesktop } from "~/context/ScreenWidthProvider"

type ChartData = {
  candles: Candle[]
  events: Event[]
}

// track subscriptions with a Map to handle multiple symbols/resolutions
const subscriptions = new Map<string, SpotSubscription>()

const fetchChartData = async (params: {
  address: string
  interval: string
  time_from: string
  time_to: string
  count_back: string
}) => {
  const url = new URL(`${solanaApiBaseUrl}/tokens/${params.address}/chart`)

  url.searchParams.set("interval", params.interval)
  url.searchParams.set("time_to", params.time_to)
  url.searchParams.set("time_from", params.time_from)
  url.searchParams.set("count_back", params.count_back)

  const data = (await fetch(url).then((res) => res.json())) as ChartData

  return {
    candles: data.candles,
    events: data.events,
    noData: data.candles.length === 0 /*  || data.candles.length < Number(params.count_back) */,
  }
}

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

const STATIC_OPTIONS = {
  locale: "en",
  fullscreen: false,
  theme: "dark",
  autosize: true,
  container: "tv_chart_container",
  library_path: "/static/charting_library/",
  enabled_features: ["timeframes_toolbar", "seconds_resolution", "two_character_bar_marks_labels"],
  disabled_features: [
    "go_to_date",
    "header_compare",
    "header_saveload",
    "popup_hints",
    "header_symbol_search",
    "horz_touch_drag_scroll",
    "vert_touch_drag_scroll",
    "main_series_scale_menu",
    "use_localstorage_for_settings",
    "symbol_info",
    "header_quick_search",
    "symbol_search_hot_key",
  ],
}

export const SpotTradingViewChart = ({ tokenInfo }: { tokenInfo: TokenInfo }) => {
  const [isChartReady, setIsChartReady] = useState(false)

  const { spotWallets } = useWalletDataClient()
  const isMarketCap = useSettingsStore((s) => s.isMarketCap)
  const { setIsMarketCap } = useSettingsStore((s) => s.actions)
  const userTransactions = useAccountStore((s) => s.userTransactions)
  const marks = useSpotTradingStore((s) => s.marks)
  const { addMarks } = useSpotTradingStore((s) => s.actions)
  const { theme } = useTheme()
  const { timeZone, setTimeZone } = useDateFormatter()
  const isDesktop = useIsDesktop()

  const [currentTimeframe, setCurrentTimeframe] = useState<{
    from: number
    to: number
    resolution?: string
  } | null>(null)

  const lastCandles = useRef(new Map<string, Bar>())
  const processedEventsRef = useRef<Set<string>>(new Set())
  const hasNoData = useRef(false)
  const lastFetchedResolution = useRef("")
  const chartContainerRef = useRef<HTMLDivElement>(null)
  const tvWidgetRef = useRef<IChartingLibraryWidget | null>(null)
  const marksRef = useRef<Event[]>([])

  const safeSpotWallets = useMemo(() => spotWallets ?? [], [spotWallets])

  const timeframe = useMemo(() => {
    if (!currentTimeframe) return null
    return {
      from: currentTimeframe.from,
      to: currentTimeframe.to,
    }
  }, [currentTimeframe])

  usePaginatedUserTokenTransactions(
    solanaApiBaseUrl,
    safeSpotWallets,
    tokenInfo.metadata.address,
    timeframe
  )

  useEffect(() => {
    const tokenTransactions: UserTradeForChart[] = []
    safeSpotWallets.forEach((wallet) => {
      const txs = userTransactions[wallet.address]?.[tokenInfo.metadata.address]
      if (txs && txs.length > 0) {
        tokenTransactions.push(...txs)
      }
    })
    const txMarks: Event[] = tokenTransactions.map(
      (tx) =>
        ({
          kind: tx.type === "buy" ? "USER_BOUGHT" : "USER_SOLD",
          price: tx.price_usd,
          time: tx.time,
          volume: tx.volume_usd,
        }) as Event
    )
    addMarks(txMarks)
  }, [userTransactions, tokenInfo.metadata.address, isMarketCap, safeSpotWallets, addMarks])

  useEffect(() => {
    marksRef.current = marks
  }, [marks])

  const datafeed = useMemo<IBasicDataFeed>(
    () => ({
      onReady: (callback) => {
        setTimeout(() =>
          callback({
            supported_resolutions: Object.keys(RESOLUTIONS_MAP) as ResolutionString[],
            supports_marks: true,
            supports_timescale_marks: false,
            currency_codes: ["USD", "SOL"],
            symbols_types: [{ name: "crypto", value: "crypto" }],
          })
        )
      },
      searchSymbols: (userInput, exchange, symbolType, onResult) => {
        onResult([])
      },
      resolveSymbol: (symbolName, onSymbolResolvedCallback) => {
        const symbolInfo: LibrarySymbolInfo = {
          ticker: tokenInfo.metadata.symbol ?? "",
          name: tokenInfo.metadata.name ?? "",
          description: `${tokenInfo.metadata.name} / USDC`,
          type: "crypto",
          session: "24x7",
          timezone: "Etc/UTC",
          exchange: "Shotgun.fun",
          minmov: 1,
          format: "price",
          pricescale: 1e7,
          has_intraday: true,
          supported_resolutions: Object.keys(RESOLUTIONS_MAP) as ResolutionString[],
          volume_precision: 2,
          has_seconds: true,
          data_status: "streaming",
          intraday_multipliers: ["1", "3", "5", "15", "30", "60", "120", "240", "480", "720"],
          seconds_multipliers: ["1", "5", "15"],
          listed_exchange: tokenInfo.pool.market,
          fractional: false,
        }

        setTimeout(() => onSymbolResolvedCallback(symbolInfo), 0)
      },
      // eslint-disable-next-line @typescript-eslint/no-misused-promises
      getBars: async (symbolInfo, resolution, periodParams, onHistoryCallback, onErrorCallback) => {
        const { from, to, firstDataRequest, countBack } = periodParams

        // Update current timeframe
        setCurrentTimeframe({ from, to, resolution })
        console.log("Chart timeframe updated:", {
          from: new Date(from * 1000).toISOString(),
          to: new Date(to * 1000).toISOString(),
          resolution,
          range: `${((to - from) / 3600).toFixed(1)} hours`,
        })

        const interval = RESOLUTIONS_MAP[resolution]

        if (!interval) {
          // Report unsupported resolution error
          // await reportErrorApi({
          //   message: `Error: ResolutionError\nMessage: Unsupported resolution: ${resolution}\nStack: null`,
          // })
          onErrorCallback(`Unsupported resolution: ${resolution}`)
          return { bars: [], noData: true }
        }

        const params = {
          interval,
          address: tokenInfo.metadata.address,
          time_to: to.toString(),
          time_from: from.toString(),
          count_back: countBack.toString(),
        }

        try {
          const data =
            hasNoData.current && lastFetchedResolution.current === resolution
              ? { candles: [], noData: true }
              : await fetchChartData(params)

          if ("events" in data) {
            const newEvents = data.events.filter((e) => {
              const eventKey = `${e.time}-${e.kind}-${e.price}-${e.volume}`

              if (!processedEventsRef.current.has(eventKey)) {
                processedEventsRef.current.add(eventKey)
                return true
              }

              return false
            })

            if (newEvents.length > 0) {
              console.log("[INITIAL MARKS - ADDING TO STORE]:", newEvents)
              addMarks(
                newEvents.map((e) => ({
                  kind: e.kind,
                  price: e.price,
                  time: e.time,
                  volume: e.volume,
                }))
              )
            }
          }

          lastFetchedResolution.current = resolution
          hasNoData.current = data.noData

          // if (firstDataRequest && data.candles.length === 0) {
          //   return { bars: [], noData: true }
          // }

          let bars: Bar[] = []

          for (const candle of data.candles) {
            bars = [
              ...bars,
              {
                time: candle.start * 1000,
                low: candle.low,
                high: candle.high,
                open: candle.open,
                close: candle.close,
                volume: candle.volume,
              },
            ]
          }

          if (bars.length > 0 && firstDataRequest) {
            const lastCandle = bars[bars.length - 1]!
            const lastCandleCopy = { ...lastCandle }
            const key = `${tokenInfo.metadata.address}:${interval}`
            lastCandles.current.set(key, lastCandleCopy)
          }

          // if (firstDataRequest && bars.length === 0) {
          //   return { bars: [], noData: true }

          // let initialPrice = calculateInitialPrice({
          //   protocol: token.protocol,
          //   liquiditySol: token.initialLiquiditySol || 0,
          //   liquidityToken: token.initialLiquidityToken || 1,
          //   protocolDetails: token.protocolDetails,
          //   usdPerSol: getUsdPerSolPrice(),
          // }) // eu.A

          // if (selecetdCurrency === "USD") {
          //   initialPrice *= getUsdPerSolPrice() || defaultUsdSolPrice // em.Je
          // }

          // bars.push({
          //   time: Date.now() - 60000, // 1 minute before now
          //   open: 0.99 * initialPrice,
          //   high: initialPrice,
          //   low: 0.99 * initialPrice,
          //   close: initialPrice,
          //   volume: 0.01,
          // })

          // }

          if (isMarketCap) {
            const supply = tokenInfo.pool.supply

            for (const bar of bars) {
              bar.close *= supply
              bar.open *= supply
              bar.high *= supply
              bar.low *= supply
            }
          }

          // Update latest bar info if it's the first request
          if (firstDataRequest) {
            // const subIntervalMs = INTERVAL_TO_MS[resolution]
            // setBarChartSubscription((prevSubscriptions) => [
            //   ...prevSubscriptions.filter((sub) => sub.subInterval !== subIntervalMs),
            //   {
            //     ...bars[bars.length - 1],
            //     subInterval: subIntervalMs,
            //   },
            // ])
          }
          onHistoryCallback(bars, { noData: data.noData })
          setIsChartReady(true)
        } catch (error) {
          void onErrorCallback(error as string)
        }
      },
      getMarks: (symbolInfo, from, to, onDataCallback) => {
        const currentMarks = marksRef.current
        console.log("getMarks called. Current marks state:", currentMarks)

        if (!currentMarks.length) return

        const marks = currentMarks
          .map((entry) => {
            const volume = "$" + formatValueWithPrecision(Number(entry.volume), 2)
            const price = "$" + formatValueWithPrecision(Number(entry.price), 2)

            switch (entry.kind) {
              case "DEV_BOUGHT":
                return {
                  id: `${entry.time}-${entry.kind}-${entry.price}-${entry.volume}`, // More robust ID
                  time: entry.time,
                  text: `Dev Bought ${volume} at ${price}`,
                  color: "green",
                  label: "DB",
                  labelFontColor: "white",
                  minSize: 24,
                }
              case "DEV_SOLD":
                return {
                  id: `${entry.time}-${entry.kind}-${entry.price}-${entry.volume}`, // More robust ID
                  time: entry.time,
                  text: `Dev Sold ${volume} at ${price}`,
                  color: "red",
                  label: "DS",
                  labelFontColor: "white",
                  minSize: 24,
                }
              case "USER_BOUGHT":
                return {
                  id: `${entry.time}-${entry.kind}-${entry.price}-${entry.volume}`,
                  time: entry.time,
                  text: `You Bought ${volume} at ${price}`,
                  color: { border: "#0B99A9", background: "#0B99A9" },
                  label: "UB",
                  labelFontColor: "black",
                  minSize: 24,
                }
              case "USER_SOLD":
                return {
                  id: `${entry.time}-${entry.kind}-${entry.price}-${entry.volume}`,
                  time: entry.time,
                  text: `You Sold ${volume} at ${price}`,
                  color: { border: "#F23546", background: "#F23546" },
                  label: "US",
                  labelFontColor: "black",
                  minSize: 24,
                }
              case "MIGRATED":
                return {
                  id: `${entry.time}-${entry.kind}-${entry.price}-${entry.volume}`, // More robust ID
                  time: entry.time,
                  text: `Token Migrated`,
                  color: "blue",
                  label: "M",
                  labelFontColor: "white",
                  minSize: 24,
                }
              default:
                return null // Handle unknown kinds by returning null
            }
          })
          .filter(Boolean) // Remove nulls from the array

        console.log("[MARKS CALLBACK]:", marks)
        onDataCallback(marks as Mark[])
      },
      subscribeBars: (symbolInfo, resolution, onRealtimeCallback, listenerGuid) => {
        const mCapMultiplier = isMarketCap ? tokenInfo.pool.supply : 1
        const tradingViewKey = `${tokenInfo.metadata.address}:${RESOLUTIONS_MAP[resolution]}`

        const sendAndStoreCandle = (candle: Bar, key: string) => {
          lastCandles.current.set(key, candle)

          if (isMarketCap && tokenInfo.pool.supply) {
            const newCandle: Bar = {
              time: candle.time,
              open: candle.open * mCapMultiplier,
              high: candle.high * mCapMultiplier,
              low: candle.low * mCapMultiplier,
              close: candle.close * mCapMultiplier,
              volume: candle.volume,
            }
            onRealtimeCallback(newCandle)
            return
          }
          onRealtimeCallback(candle)
        }

        const lastCandleNeedsCorrection = (
          lastCandle: Bar | undefined,
          newCandle: Bar
        ): boolean => {
          if (!lastCandle) return false
          if (newCandle.time === lastCandle.time) return false
          if (lastCandle.close === newCandle.open) return false

          return true
        }

        const intervalString = RESOLUTIONS_MAP[resolution]
        if (!intervalString) {
          return
        }

        console.warn("LAST CANDLES", lastCandles)
        console.warn("LAST CANDLE IS:", lastCandles.current.get(tradingViewKey))

        const subscription = subscriptionClient.candle(
          tokenInfo.metadata.address,
          intervalString,
          lastCandles.current.get(tradingViewKey),
          (data) => {
            if ("start" in data) {
              const newCandle = {
                ...data,
                time: data.start * 1000,
              }

              const lastCandle = lastCandles.current.get(tradingViewKey)

              // in case we are updating an older candle, avoids error time violation from lib
              if (lastCandle && newCandle.time < lastCandle.time) return

              if (lastCandleNeedsCorrection(lastCandle, newCandle)) {
                const correctedLastCandle: Bar = {
                  ...lastCandle!,
                  close: newCandle.open,
                  high: Math.max(lastCandle!.high, newCandle.open),
                  low: Math.min(lastCandle!.low, newCandle.open),
                }
                sendAndStoreCandle(correctedLastCandle, tradingViewKey)
              }

              sendAndStoreCandle(newCandle, tradingViewKey)
            }
          }
        )

        subscriptions.set(listenerGuid, subscription)
      },
      unsubscribeBars: (listenerGuid: string) => {
        subscriptions.get(listenerGuid)?.unsubscribe()
      },
    }),
    [
      tokenInfo.metadata.symbol,
      tokenInfo.metadata.name,
      tokenInfo.metadata.address,
      tokenInfo.pool.market,
      tokenInfo.pool.supply,
      isMarketCap,
      addMarks, // Keep addMarks here because getBars calls it directly
      setCurrentTimeframe, // Add setCurrentTimeframe for getBars function
    ]
  )

  useEffect(() => {
    if (!chartContainerRef.current) return

    console.log("GENERATING CHART")
    const initialOptions: ChartingLibraryWidgetOptions = {
      symbol: tokenInfo.metadata.symbol ?? "",
      timezone: localStorage.getItem(TIMEZONE_STORAGE_KEY) as Timezone,
      datafeed,
      interval: (localStorage.getItem("spot-tradingview-chart-resolution") ||
        "1") as ResolutionString,
      container: chartContainerRef.current,
      library_path: "/static/charting_library/",
      locale: "en",
      autosize: STATIC_OPTIONS.autosize,
      theme: theme === "system" ? "dark" : theme === "dark" ? "dark" : "light",
      //   auto_save_delay: 0.5, // Save chart every 0.5 seconds
      load_last_chart: true,
      // loading_screen: {
      //   backgroundColor: themeBgSecondary,
      // },
      custom_css_url: "/tradingview.css",
      debug: false,
      //   header_widget_buttons_mode: "adaptive",
      disabled_features: STATIC_OPTIONS.disabled_features as ChartingLibraryFeatureset[],
      enabled_features: STATIC_OPTIONS.enabled_features as ChartingLibraryFeatureset[],
      overrides: {
        // https://www.tradingview.com/charting-library-docs/latest/customization/styles/
        "paneProperties.background":
          theme === "system" ? "#0E0F11" : theme === "dark" ? "#0E0F11" : "#fff",
        "paneProperties.backgroundType": "solid",
        "scalesProperties.fontSize": isDesktop ? 12 : 4,
        "mainSeriesProperties.candleStyle.drawBorder": false,
      },
      custom_formatters: {
        priceFormatterFactory: () => {
          return {
            format: (price: number) => {
              if (price >= 1_000_000_000_000) {
                return `$${(price / 1_000_000_000_000).toFixed(3)}T`
              }
              if (price >= 1_000_000_000) {
                return `$${(price / 1_000_000_000).toFixed(3)}B`
              }

              if (price >= 1000000) {
                return `$${(price / 1_000_000).toFixed(3)}M`
              }

              if (price >= 1_000) {
                return `$${(price / 1_000).toFixed(3)}K`
              }

              return `$${price.toPrecision(3)}`
            },
          }
        },
      },
    }

    const tvWidget = new window.TradingView.widget(initialOptions)
    tvWidgetRef.current = tvWidget

    subscriptionClient.subscribeToPool(tokenInfo.metadata.address)

    tvWidgetRef.current.subscribe("onAutoSaveNeeded", () => {
      localStorage.setItem(
        "spot-tradingview-chart-resolution",
        tvWidgetRef.current?.activeChart().resolution() ?? ""
      )
    })

    tvWidgetRef.current.onChartReady(() => {
      setIsChartReady(true)
      tvWidgetRef.current?.activeChart().executeActionById("timeScaleReset")
      tvWidgetRef.current?.activeChart().zoomOut()

      tvWidgetRef.current
        ?.activeChart()
        .getTimezoneApi()
        .onTimezoneChanged()
        .subscribe(
          null,
          (timezone) => {
            setTimeZone(timezone)
          },
          false
        )

      tvWidgetRef.current
        ?.activeChart()
        .getPanes()[0]
        ?.getMainSourcePriceScale()
        ?.setAutoScale(true)

      void tvWidgetRef.current?.headerReady().then(() => {
        const toggleBubblesButton = tvWidgetRef.current?.createButton()

        if (toggleBubblesButton) {
          toggleBubblesButton.setAttribute("title", "Click to toggle bubbles")
          toggleBubblesButton.textContent = "Hide Bubbles"

          toggleBubblesButton.addEventListener("click", function () {
            if (toggleBubblesButton.textContent === "Show Bubbles") {
              tvWidgetRef.current?.activeChart().refreshMarks()
              toggleBubblesButton.setAttribute("title", "Hide Bubbles")
              toggleBubblesButton.textContent = "Hide Bubbles"
            } else {
              tvWidgetRef.current?.activeChart().clearMarks()
              toggleBubblesButton.setAttribute("title", "Show Bubbles")
              toggleBubblesButton.textContent = "Show Bubbles"
            }
          })
        }

        // Market Cap/Price button
        const mCapButton = tvWidgetRef.current?.createButton()

        if (mCapButton) {
          mCapButton.setAttribute("title", "Toggle Market Cap vs Price")
          mCapButton.classList.add("apply-common-tooltip")

          mCapButton.addEventListener("click", () => {
            const newIsMarketCap = !isMarketCap
            setIsMarketCap(newIsMarketCap)

            mCapButton.innerHTML = newIsMarketCap
              ? "<p><span style='color: #7ed676;'>Market Cap</span>/Price</p>"
              : "<p>Market Cap/<span style='color: #7ed676;'>Price</span></p>"
          })

          mCapButton.innerHTML = isMarketCap
            ? "<p><span style='color: #7ed676;'>Market Cap</span>/Price</p>"
            : "<p>Market Cap/<span style='color: #7ed676;'>Price</span></p>"
        }
      })
    })

    return () => {
      hasNoData.current = false
      lastCandles.current = new Map<string, Bar>()
      marksRef.current = []
      processedEventsRef.current = new Set<string>()

      subscriptionClient.unsubscribeFromPool(tokenInfo.metadata.address)

      setIsChartReady(false)
      if (tvWidgetRef.current) {
        tvWidget.remove()
        // tvWidgetRef.current = null
      }
    }
  }, [
    datafeed,
    isMarketCap,
    setTimeZone,
    theme,
    tokenInfo.metadata.symbol,
    tokenInfo.metadata.address,
    isDesktop,
    setIsMarketCap,
  ])

  useEffect(() => {
    if (!isChartReady || !tvWidgetRef.current) return

    tvWidgetRef.current
      .activeChart()
      .getTimezoneApi()
      .setTimezone(timeZone as TimezoneId)
  }, [timeZone, isChartReady])

  useEffect(() => {
    if (!isChartReady || !tvWidgetRef.current) return

    try {
      console.log("REFRESH MARKS")
      tvWidgetRef.current.activeChart().refreshMarks()
    } catch (error) {
      console.error("Error refreshing marks:", error)
    }
  }, [marks, isChartReady])

  return (
    <div
      ref={chartContainerRef}
      id="tv_chart_container"
      className="size-full"
      style={{ height: "100% !important" }}
    />
  )
}
