import React, { useEffect, useState } from "react"

// import { useScreenLayout } from "~/hooks/use-screen-layout"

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

  const defaultInterval = (spot ? "1" : "60") as ResolutionString

  // const { isMobile } = useScreenLayout()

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
            theme: "dark",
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
              "header_screenshot",
              "header_settings",
              "header_undo_redo",
            ],
            // enabled_features: isMobile ? ["hide_left_toolbar_by_default"] : [],
            enabled_features: [],
            overrides: {
              // https://www.tradingview.com/charting-library-docs/latest/customization/styles/
              "paneProperties.background": "#000",
              "paneProperties.backgroundType": "solid",
              // "mainSeriesProperties.candleStyle.upColor": "#A1F4EF",
              // "mainSeriesProperties.candleStyle.downColor": "#EF5177",
              "mainSeriesProperties.candleStyle.drawBorder": false,
            },
            custom_css_url: "/tradingview.css",
            debug: env.NODE_ENV === "development",
          }

          const tvWidget = new widget(widgetOptions)
          setWidgetState(tvWidget)
        }
      }}
      className="size-full"
    />
  )
}
