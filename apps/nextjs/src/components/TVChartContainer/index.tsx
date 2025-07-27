import React, { useEffect, useMemo, useState } from "react"
import { useTheme } from "next-themes"

import type {
  ChartingLibraryWidgetOptions,
  IChartingLibraryWidget,
  ResolutionString,
  Timezone,
} from "../../../public/static/charting_library"
import { widget } from "../../../public/static/charting_library"
import { datafeed } from "./datafeed"
import { datafeed as spotDatafeed, SymbolNameSchema } from "./spot-datafeed"

function createWidgetOptions(
  symbolName: string,
  spot: boolean,
  defaultInterval: ResolutionString,
  container: HTMLDivElement,
  theme: string | undefined
): ChartingLibraryWidgetOptions {
  return {
    symbol: symbolName,
    datafeed: spot ? spotDatafeed : datafeed,
    interval: defaultInterval,
    container,
    library_path: "/static/charting_library/",
    locale: "en",
    custom_formatters: {
      priceFormatterFactory: (symbolInfo) => {
        if (symbolInfo === null) {
          return null
        }

        return {
          format: (price) => {
            if (price >= 1_000_000_000_000) {
              return `${(price / 1_000_000_000_000).toFixed(3)}T`
            }
            if (price >= 1_000_000_000) {
              return `${(price / 1_000_000_000).toFixed(3)}B`
            }

            if (price >= 1000000) {
              return `${(price / 1_000_000).toFixed(3)}M`
            }

            if (price >= 1_000) {
              return `${(price / 1_000).toFixed(3)}K`
            }

            return price.toPrecision(3)
          },
        }
      },
    },
    fullscreen: false,
    autosize: true,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone as Timezone,
    theme: theme === "system" ? "dark" : theme === "dark" ? "dark" : "light",
    disabled_features: [
      "timeframes_toolbar",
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
      // removes some noise from the header to keep it more minimal
      "header_quick_search",
    ],
    enabled_features: [
      "timeframes_toolbar",
      "two_character_bar_marks_labels",
      "seconds_resolution",
    ],
    overrides: {
      // https://www.tradingview.com/charting-library-docs/latest/customization/styles/
      "paneProperties.background":
        theme === "system" ? "#1E1D1D" : theme === "dark" ? "#1E1D1D" : "#fff",
      "paneProperties.backgroundType": "solid",
      "mainSeriesProperties.candleStyle.drawBorder": false,
    },
    custom_css_url: "/tradingview.css",
    debug: false,
  }
}

function setupButtons(
  tvWidget: IChartingLibraryWidget,
  spot: boolean,
  defaultInterval: ResolutionString,
  containerRef: React.RefObject<HTMLDivElement | null>,
  theme: string | undefined
) {
  tvWidget.onChartReady(() => {
    // https://github.com/tradingview/charting-library-examples/blob/master/react-typescript/src/components/TVChartContainer/index.tsx

    void tvWidget.headerReady().then(() => {
      const button = tvWidget.createButton()

      button.setAttribute("title", "Hide Bubbles")
      button.textContent = "Hide Bubbles"

      button.addEventListener("click", function () {
        if (button.textContent === "Show Bubbles") {
          tvWidget.chart().refreshMarks()
          button.setAttribute("title", "Hide Bubbles")
          button.textContent = "Hide Bubbles"
        } else {
          tvWidget.chart().clearMarks()
          button.setAttribute("title", "Show Bubbles")
          button.textContent = "Show Bubbles"
        }
      })

      if (spot) {
        const symbol = tvWidget.chart().symbolExt()?.full_name
        const parsedSymbol = SymbolNameSchema.parse(symbol?.split(":").slice(1).join(":"))

        // Market Cap/Price button
        const mcapButton = tvWidget.createButton()
        mcapButton.setAttribute("title", "Market Cap/Price")
        if (parsedSymbol.marketCap) {
          mcapButton.innerHTML = "<p><span style='color: #7ed676;'>Market Cap</span>/Price</p>"
        } else {
          mcapButton.innerHTML = "<p>Market Cap/<span style='color: #7ed676;'>Price</span></p>"
        }

        mcapButton.addEventListener("click", function () {
          const newMarketCap = !parsedSymbol.marketCap
          const newSymbol = `${parsedSymbol.name}:${parsedSymbol.tokenAddress}:${parsedSymbol.token_decimals}:${newMarketCap}:${parsedSymbol.supply}`

          // Trigger re-creation with new symbol
          tvWidget.remove()

          const newTvWidget = new widget(
            createWidgetOptions(newSymbol, spot, defaultInterval, containerRef.current!, theme)
          )
          setupButtons(newTvWidget, spot, defaultInterval, containerRef, theme)
        })
      }
    })
  })
}

type Props = {
  symbolName: string
  spot?: boolean
  createdTime?: number
}

export default function TVChartContainer({ symbolName, spot = false, createdTime }: Props) {
  const [widgetState, setWidgetState] = useState<IChartingLibraryWidget>()
  const containerRef = React.useRef<HTMLDivElement | null>(null)

  const { theme } = useTheme()

  const defaultInterval = useMemo(() => {
    if (!createdTime) {
      return "60" as ResolutionString
    }

    const now = Date.now()

    // if the token is less than 1 minute old, use 1s resolution
    if (now - createdTime * 1000 < 1000 * 60) {
      return "1S" as ResolutionString
    }

    // if the token is less than 1 hour old, use 1m resolution
    if (now - createdTime * 1000 < 1000 * 60 * 60) {
      return "1" as ResolutionString
    }

    // otherwise, use 1h resolution
    return "60" as ResolutionString
  }, [createdTime])

  useEffect(() => {
    return () => {
      widgetState?.remove()
    }
  }, [widgetState])

  useEffect(() => {
    // necessary to avoid app from crashing in dev mode during HMR
    try {
      widgetState?.setSymbol(symbolName, defaultInterval, () => null)
    } catch {
      // do nothing
    }
  }, [widgetState, symbolName, defaultInterval])

  return (
    <div
      ref={(node) => {
        if (!node || widgetState) return

        containerRef.current = node

        const tvWidget = new widget(
          createWidgetOptions(symbolName, spot, defaultInterval, node, theme)
        )

        setupButtons(tvWidget, spot, defaultInterval, containerRef, theme)

        // const priceScale = tvWidget.chart().getPanes()[0]?.getMainSourcePriceScale()

        // priceScale && priceScale.setAutoScale(true)

        setWidgetState(tvWidget)
      }}
      className="size-full"
    />
  )
}
