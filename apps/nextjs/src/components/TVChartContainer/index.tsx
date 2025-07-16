import React, { useEffect, useState } from "react"
import { useTheme } from "next-themes"

import type {
  ChartingLibraryWidgetOptions,
  IChartingLibraryWidget,
  ResolutionString,
} from "../../../public/static/charting_library"
import { env } from "~/env"
import { widget } from "../../../public/static/charting_library"
import { datafeed } from "./datafeed"
import { datafeed as spotDatafeed } from "./spot-datafeed"

export default function TVChartContainer({
  symbolName,
  spot = false,
}: {
  symbolName: string
  spot?: boolean
}) {
  const [widgetState, setWidgetState] = useState<IChartingLibraryWidget>()

  const { theme } = useTheme()

  const defaultInterval = (spot ? "1" : "60") as ResolutionString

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
        if (!node) return

        if (!widgetState) {
          const widgetOptions: ChartingLibraryWidgetOptions = {
            symbol: symbolName,
            datafeed: spot ? spotDatafeed : datafeed,
            interval: defaultInterval,
            container: node,
            library_path: "/static/charting_library/",
            locale: "en",
            fullscreen: false,
            autosize: true,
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
            debug: env.NODE_ENV === "development",
          }

          const tvWidget = new widget(widgetOptions)

          setWidgetState(tvWidget)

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
      }}
      className="size-full"
    />
  )
}
