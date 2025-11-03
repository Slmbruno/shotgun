import { useEffect, useMemo, useRef, useState } from "react"
import { useTheme } from "next-themes"

import usePaginatedUserTokenTransactions from "../_hooks/usePaginatedUserTokenTransactions"
import { useDateFormatter, useKolsDataQuery } from "@shotgun/hooks"
import { TIMEZONE_STORAGE_KEY } from "node_modules/@shotgun/hooks/src/useDateFormatter"

import { TokenInfo } from "@shotgun/types/trending"
import {
  formartSmartNumberWithPrecisionCallback,
  formatAddress,
  formatSmartNumber,
} from "@shotgun/utils/format"
import useSettingsStore from "@shotgun/zustand/useSettingsStore"

import type {
  Bar,
  ChartingLibraryWidgetOptions,
  IBasicDataFeed,
  IChartingLibraryWidget,
  LibrarySymbolInfo,
  Mark,
  ResolutionString,
  Timezone,
} from "../../../../../public/static/charting_library/charting_library"
import type { Event, SpotSubscription } from "~/app/trade/spot/WebsocketClient"
import ChartLineManager from "~/app/trade/ChartLineManager"
import useSpotTradingStore from "~/app/trade/spot/useSpotTradingStore"
import { subscriptionClient } from "~/app/trade/spot/WebsocketClient"
import { apiBaseUrl } from "~/constants"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import { RESOLUTIONS_MAP } from "./constants"
import useAvgLinesOnTVChart from "./useAvgLinesOnTVChart"
import useLimitOrderPreviewOnTVChart from "./useLimitOrderPreviewOnTVChart"
import useLimitOrdersOnTVChart from "./useLimitOrdersOnTVChart"
import useTxMarksOnTVChart from "./useTxMarksOnTVChart"
import {
  fetchChartData,
  generateIdFromEvent,
  isValidTradingViewWidget,
  lastCandleNeedsCorrection,
  transformBars,
} from "./utils"

// track subscriptions with a Map to handle multiple symbols/resolutions
const subscriptions = new Map<string, SpotSubscription>()

const TVChart = ({ tokenInfo }: { tokenInfo: TokenInfo }) => {
  const [isChartReady, setIsChartReady] = useState(false)

  const { theme } = useTheme()
  const isDesktop = useIsDesktop()
  const { timeZone, setTimeZone } = useDateFormatter()

  const marks = useSpotTradingStore((s) => s.marks)
  const isMarketCap = useSettingsStore((s) => s.isMarketCap)
  const { addMarks } = useSpotTradingStore((s) => s.actions)
  const { setIsMarketCap } = useSettingsStore((s) => s.actions)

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
  const lineManagerRef = useRef<ChartLineManager | null>(null)
  const preservedMarksRef = useRef<Event[]>([])
  const resetCacheRef = useRef<null | (() => void)>(null)

  const isMarketCapRef = useRef(isMarketCap)
  useEffect(() => {
    isMarketCapRef.current = isMarketCap
  }, [isMarketCap])

  const supplyRef = useRef<number | undefined>(tokenInfo.pool.supply)
  useEffect(() => {
    supplyRef.current = tokenInfo.pool.supply
  }, [tokenInfo.pool.supply])

  const timeframe = useMemo(() => {
    if (!currentTimeframe) return null
    return {
      from: currentTimeframe.from,
      to: currentTimeframe.to,
    }
  }, [currentTimeframe])

  usePaginatedUserTokenTransactions(tokenInfo.metadata.address, timeframe)

  const cleanupTxMarks = useTxMarksOnTVChart(tvWidgetRef, isChartReady)
  const cleanupAvgLines = useAvgLinesOnTVChart(tvWidgetRef, isChartReady)
  const cleanupLimitOrders = useLimitOrdersOnTVChart(tvWidgetRef, isChartReady)
  const cleanupLimitOrderPreview = useLimitOrderPreviewOnTVChart(tvWidgetRef, isChartReady)
  const { kols } = useKolsDataQuery(apiBaseUrl)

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
      getBars: async (
        _symbolInfo,
        resolution,
        periodParams,
        onHistoryCallback,
        onErrorCallback
      ) => {
        const { from, to, firstDataRequest, countBack } = periodParams

        setCurrentTimeframe({ from, to, resolution })

        const interval = RESOLUTIONS_MAP[resolution]

        if (!interval) {
          onErrorCallback(`Unsupported resolution: ${resolution}`)
          return { bars: [], noData: true }
        }

        try {
          const data =
            hasNoData.current && lastFetchedResolution.current === resolution
              ? { candles: [], noData: true }
              : await fetchChartData({
                  interval,
                  address: tokenInfo.metadata.address,
                  time_to: to.toString(),
                  time_from: from.toString(),
                  count_back: countBack.toString(),
                })

          if ("events" in data) {
            const newEvents = data.events.filter((e) => {
              const eventKey = `${e.time}-${e.kind}-${e.price}-${e.volume}`

              if (!processedEventsRef.current.has(eventKey)) {
                processedEventsRef.current.add(eventKey)
                return true
              }

              return false
            })

            if (newEvents.length) addMarks(newEvents)
          }

          const rawBars: Bar[] = data.candles.map((c) => ({
            time: c.start * 1000,
            low: c.low,
            high: c.high,
            open: c.open,
            close: c.close,
            volume: c.volume,
          }))

          if (rawBars.length && firstDataRequest) {
            const lastCandle = rawBars[rawBars.length - 1]!
            const lastCandleCopy = { ...lastCandle }
            const key = `${tokenInfo.metadata.address}:${interval}`

            lastCandles.current.set(key, lastCandleCopy)
          }

          const bars = transformBars(rawBars, supplyRef.current, isMarketCapRef.current)

          onHistoryCallback(bars, { noData: data.noData })
          lastFetchedResolution.current = resolution
          hasNoData.current = data.noData
          setIsChartReady(true)
        } catch (err) {
          void onErrorCallback(err as string)
        }
      },
      getMarks: (_symbolInfo, _from, _to, onDataCallback) => {
        const currentMarks = marksRef.current

        if (!currentMarks.length) return

        const defaultLabel = { labelFontColor: "white", minSize: 24 }

        const createTradeMark = (
          entry: Event,
          user: string,
          action: string,
          color: string,
          label: string
        ) => {
          const volume = "$" + formatSmartNumber(entry.volume || 0)
          const price = "$" + formatSmartNumber(entry.price || 0)

          return {
            id: generateIdFromEvent(entry),
            time: entry.time,
            text: `${user} ${action} ${volume} at ${price} USD`,
            color,
            label,
            ...defaultLabel,
          }
        }

        const createEmojiTradeMark = (
          entry: Event,
          name: string | undefined,
          address: string,
          action: string,
          color: string,
          emoji: string
        ) => {
          const volume = "$" + formatSmartNumber(entry.volume || 0)
          const price = "$" + formatSmartNumber(entry.price || 0)

          const kol = kols[address]

          if (kol) {
            return {
              id: generateIdFromEvent(entry),
              time: entry.time,
              text: `${kol.name} ${action} ${volume} at ${price} USD`,
              color,
              label: "K",
              imageUrl: kol.avatar,
              minSize: 28,
              labelFontSize: 20,
              borderColor: color,
            }
          }

          return {
            id: generateIdFromEvent(entry),
            time: entry.time,
            text: `${name ?? formatAddress(address, 1)} ${action} ${volume} at ${price} USD`,
            color,
            label: emoji,
            minSize: 28,
            labelFontSize: 20,
            borderColor: color,
          }
        }

        const getMigratedText = (entry: Event) => {
          return `Token migrated at ${new Date(entry.time * 1000).toLocaleString("en-US", { timeZone, month: "short", day: "numeric", hour: "numeric", minute: "2-digit", hour12: false })}`
        }

        const marks = currentMarks
          .map((entry) => {
            switch (entry.kind) {
              case "DEV_BOUGHT":
                return createTradeMark(entry, "Dev", "bought", "green", "Dev")
              case "DEV_SOLD":
                return createTradeMark(entry, "Dev", "sold", "red", "Dev")
              case "USER_BOUGHT":
                return createTradeMark(entry, "You", "bought", "green", "You")
              case "USER_SOLD":
                return createTradeMark(entry, "You", "sold", "red", "You")
              case "FAV_BOUGHT":
                return createEmojiTradeMark(
                  entry,
                  entry.name,
                  entry.address,
                  "bought",
                  "green",
                  entry.emoji
                )
              case "FAV_SOLD":
                return createEmojiTradeMark(
                  entry,
                  entry.name,
                  entry.address,
                  "sold",
                  "red",
                  entry.emoji
                )
              case "MIGRATED":
                return {
                  ...defaultLabel,
                  id: `${entry.time}-${entry.kind}`,
                  time: entry.time,
                  text: getMigratedText(entry),
                  color: "blue",
                  label: "M",
                }
              default:
                return null // Handle unknown kinds by returning null
            }
          })
          .filter(Boolean) // Remove nulls from the array

        onDataCallback(marks as Mark[])
      },
      subscribeBars: (
        _symbolInfo,
        resolution,
        onRealtimeCallback,
        listenerGuid,
        onResetCacheNeededCallback
      ) => {
        resetCacheRef.current = onResetCacheNeededCallback

        const intervalString = RESOLUTIONS_MAP[resolution]

        if (!intervalString) return

        const tradingViewKey = `${tokenInfo.metadata.address}:${intervalString}`

        const sendAndStoreCandle = (candle: Bar) => {
          lastCandles.current.set(tradingViewKey, candle)

          let formattedCandle: Bar = candle

          if (isMarketCapRef.current && tokenInfo.pool.supply) {
            const supply = tokenInfo.pool.supply

            formattedCandle = {
              time: candle.time,
              open: candle.open * supply,
              high: candle.high * supply,
              low: candle.low * supply,
              close: candle.close * supply,
              volume: candle.volume,
            }
          }

          onRealtimeCallback(formattedCandle)
        }

        const subscription = subscriptionClient.candle(
          tokenInfo.metadata.address,
          intervalString,
          lastCandles.current.get(tradingViewKey),
          (data) => {
            if (!("start" in data)) return

            let newCandle: Bar = { ...data, time: data.start * 1000 }

            const lastCandle = lastCandles.current.get(tradingViewKey)

            // in case we are updating an older candle, avoids error time violation from lib
            if (lastCandle && newCandle.time < lastCandle.time) return

            if (lastCandleNeedsCorrection(lastCandle, newCandle)) {
              newCandle = {
                ...lastCandle!,
                close: newCandle.open,
                high: Math.max(lastCandle!.high, newCandle.open),
                low: Math.min(lastCandle!.low, newCandle.open),
              }
            }

            sendAndStoreCandle(newCandle)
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
      addMarks, // Keep addMarks here because getBars calls it directly
      setCurrentTimeframe, // Add setCurrentTimeframe for getBars function
      timeZone,
      kols,
    ]
  )

  useEffect(() => {
    if (!chartContainerRef.current) return

    const initialOptions: ChartingLibraryWidgetOptions = {
      symbol: tokenInfo.metadata.symbol ?? "",
      timezone: (localStorage.getItem(TIMEZONE_STORAGE_KEY) as Timezone | null) ?? "Etc/UTC",
      datafeed,
      interval: (localStorage.getItem("spot-tradingview-chart-resolution") ||
        "1") as ResolutionString,
      container: chartContainerRef.current,
      library_path: "/static/charting_library/",
      locale: "en",
      autosize: true,
      enabled_features: [
        "timeframes_toolbar",
        "seconds_resolution",
        "two_character_bar_marks_labels",
      ],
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
      theme: theme === "system" ? "dark" : theme === "dark" ? "dark" : "light",
      load_last_chart: true,
      custom_css_url: "/tradingview.css",
      debug: false,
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
            format: formartSmartNumberWithPrecisionCallback(6),
          }
        },
      },
    }

    const tvWidget = new window.TradingView.widget(initialOptions)
    tvWidgetRef.current = tvWidget

    subscriptionClient.subscribeToPool(tokenInfo.metadata.address)

    tvWidgetRef.current.onChartReady(() => {
      if (!isValidTradingViewWidget(tvWidgetRef.current)) return

      setIsChartReady(true)

      // Restore preserved marks
      if (preservedMarksRef.current.length > 0) {
        marksRef.current = preservedMarksRef.current
        preservedMarksRef.current = []
      }

      if (!lineManagerRef.current) {
        lineManagerRef.current = new ChartLineManager({
          tvWidgetRef,
          marksRef,
          lastCandles,
          getIsMarketCap: () => isMarketCapRef.current,
          getSupply: () => supplyRef.current || 1,
          generateIdFromEvent,
        })
      }
      tvWidgetRef.current.activeChart().executeActionById("timeScaleReset")
      tvWidgetRef.current.activeChart().zoomOut()

      // Subscribe to resolution changes for instant saving
      tvWidgetRef.current
        .activeChart()
        .onIntervalChanged()
        .subscribe(
          null,
          (interval) => {
            localStorage.setItem("spot-tradingview-chart-resolution", interval)
          },
          false
        )

      tvWidgetRef.current
        .activeChart()
        .getTimezoneApi()
        .onTimezoneChanged()
        .subscribe(
          null,
          (timezone) => {
            setTimeZone(timezone)
          },
          false
        )

      tvWidgetRef.current.activeChart().getPanes()[0]?.getMainSourcePriceScale()?.setAutoScale(true)

      void tvWidgetRef.current.headerReady().then(() => {
        if (!isValidTradingViewWidget(tvWidgetRef.current)) return

        const toggleBubblesButton = tvWidgetRef.current.createButton()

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

        // Market Cap/Price button
        const mCapButton = tvWidgetRef.current.createButton()

        mCapButton.setAttribute("title", "Toggle Market Cap vs Price")
        mCapButton.classList.add("apply-common-tooltip")

        mCapButton.addEventListener("click", () => {
          const newIsMarketCap = !isMarketCap
          setIsMarketCap(newIsMarketCap)
          mCapButton.innerHTML = newIsMarketCap
            ? "<p><span style='color: #7ed676;'>Market Cap</span>/Price</p>"
            : "<p>Market Cap/<span style='color: #7ed676;'>Price</span></p>"
        })

        mCapButton.innerHTML = isMarketCapRef.current
          ? "<p><span style='color: #7ed676;'>Market Cap</span>/Price</p>"
          : "<p>Market Cap/<span style='color: #7ed676;'>Price</span></p>"
      })

      tvWidgetRef.current.subscribe("onMarkHover", (markId: string | number) => {
        lineManagerRef.current?.handleMarkHover(markId)
      })

      tvWidgetRef.current.subscribe("onMarkClick", (markId: string | number) => {
        lineManagerRef.current?.handleMarkClick(markId)
      })

      tvWidgetRef.current.subscribe("onMarkOut", () => {
        lineManagerRef.current?.handleMarkOut()
      })
    })

    return () => {
      hasNoData.current = false
      lastCandles.current = new Map<string, Bar>()
      // Preserve marks before cleanup
      preservedMarksRef.current = marksRef.current
      marksRef.current = []
      processedEventsRef.current = new Set<string>()

      subscriptionClient.unsubscribeFromPool(tokenInfo.metadata.address)

      setIsChartReady(false)
      if (tvWidgetRef.current) {
        tvWidget.remove()
      }
    }
  }, [
    theme,
    datafeed,
    isDesktop,
    tokenInfo.pool.supply,
    tokenInfo.metadata.symbol,
    tokenInfo.metadata.address,
    setTimeZone,
    setIsMarketCap,
    isMarketCap,
  ])

  useEffect(() => {
    if (!isChartReady || !isValidTradingViewWidget(tvWidgetRef.current)) return

    try {
      const activeChart = tvWidgetRef.current.activeChart()
      // eslint-disable-next-line @typescript-eslint/prefer-optional-chain, @typescript-eslint/no-unnecessary-condition
      if (activeChart && activeChart.getTimezoneApi) {
        activeChart.getTimezoneApi().setTimezone(timeZone)
      }
    } catch (error) {
      console.warn("Failed to set timezone:", error)
    }
  }, [timeZone, isChartReady])

  useEffect(() => {
    if (!isChartReady || !isValidTradingViewWidget(tvWidgetRef.current)) return

    try {
      tvWidgetRef.current.activeChart().refreshMarks()
    } catch (error) {
      console.error("Error refreshing marks:", error)
    }
  }, [marks, isChartReady])

  useEffect(() => {
    return () => {
      cleanupTxMarks()
      cleanupAvgLines()
      cleanupLimitOrders()
    }
  }, [cleanupTxMarks, cleanupLimitOrders, cleanupLimitOrderPreview, cleanupAvgLines])

  return (
    <div
      ref={chartContainerRef}
      id="tv_chart_container"
      className="size-full"
      style={{ height: "100% !important" }}
    />
  )
}

export default TVChart
