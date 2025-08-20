import React, { useEffect, useMemo, useState } from "react"
import { useTheme } from "next-themes"

import type {
  ChartingLibraryWidgetOptions,
  IChartingLibraryWidget,
  ResolutionString,
  Timezone,
} from "../../../public/static/charting_library"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import { widget } from "../../../public/static/charting_library"
import { datafeed } from "./datafeed"

function createWidgetOptions(
  symbolName: string,
  defaultInterval: ResolutionString,
  container: HTMLDivElement,
  theme: string | undefined,
  isDesktop: boolean
): ChartingLibraryWidgetOptions {
  return {
    symbol: symbolName,
    datafeed: datafeed,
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
        theme === "system" ? "#0E0F11" : theme === "dark" ? "#0E0F11" : "#fff",
      "paneProperties.backgroundType": "solid",
      "scalesProperties.fontSize": isDesktop ? 12 : 4,
      "mainSeriesProperties.candleStyle.drawBorder": false,
    },
    custom_css_url: "/tradingview.css",
    debug: false,
  }
}

function setupButtons(tvWidget: IChartingLibraryWidget) {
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
    })
  })
}

type Props = {
  symbolName: string
  createdTime?: number
}

export default function TVChartContainer({ symbolName, createdTime }: Props) {
  const [widgetState, setWidgetState] = useState<IChartingLibraryWidget>()
  const containerRef = React.useRef<HTMLDivElement | null>(null)

  const { theme } = useTheme()

  const isDesktop = useIsDesktop()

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
      if (datafeed.cleanupMarksSubscriptions) {
        datafeed.cleanupMarksSubscriptions()
      }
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
          createWidgetOptions(symbolName, defaultInterval, node, theme, isDesktop)
        )

        setupButtons(tvWidget)

        // const priceScale = tvWidget.chart().getPanes()[0]?.getMainSourcePriceScale()

        // priceScale && priceScale.setAutoScale(true)

        setWidgetState(tvWidget)
      }}
      className="size-full"
    />
  )
}
