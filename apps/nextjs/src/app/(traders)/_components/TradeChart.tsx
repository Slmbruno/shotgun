import React, { useMemo, useState } from "react"
import Highcharts, { AnnotationsOptions } from "highcharts"
import HighchartsReact from "highcharts-react-official"
import AnnotationsFactory from "highcharts/modules/annotations"
import noData from "highcharts/modules/no-data-to-display"

import useHyperliquidTradeTimeSeries from "../perps/_hooks/useHyperliquidTradeTimeSeries"
import usePerpTraderParams from "../perps/[address]/_hooks/usePerpTraderParams"
import { useCurrencyFormatter, useSeriesMinMax } from "@shotgun/hooks"
import { useTradeTimeSeries } from "@shotgun/hooks/perps"

import { FeatureEnabled } from "~/components/FeatureEnabled"
import Loader from "~/components/Loader"
import NoDataOverlay from "~/components/NoDataOverlay"
import { TabSwitch } from "~/components/ui"
import { badgeVariants } from "~/components/ui/Badge"

import { Trade, TradeStatus } from "@shotgun/types"
import { ProtocolKeys } from "@shotgun/types/protocols"
import {
  TimeSeriesEvents,
  TimeSeriesMap,
  TimeSeriesPoint,
  TradeTimeseries,
} from "@shotgun/types/timeSeries"
import { cn } from "@shotgun/utils"
import { formatPercentage } from "@shotgun/utils/format"

import { perpsApiBaseUrl } from "~/constants"
import { defaultChartOptions, zoomingOptions } from "../../../constants/charts"

if (typeof Highcharts === "object") {
  AnnotationsFactory(Highcharts)
  noData(Highcharts)
}

interface Props {
  trade: Trade
  axes?: boolean
  zoom?: boolean
  displayTooltip?: boolean
}

const TradeChart = ({ trade, axes = true, zoom = true, displayTooltip = true }: Props) => {
  const [chartType, setChartType] = useState<"real" | "fake">("real")

  const [{ protocol }] = usePerpTraderParams()

  const { data: perpsData, isLoading: isTimeseriesLoading } = useTradeTimeSeries(
    perpsApiBaseUrl,
    {
      tradeId: trade.id,
      noisy: chartType === "fake",
    },
    { enabled: protocol !== ProtocolKeys.HYPERLIQUID }
  )

  const { data: hyperliquidData, isLoading: hyperliquidLoading } =
    useHyperliquidTradeTimeSeries(trade)

  const data = useMemo<TradeTimeseries | undefined>(() => {
    if (protocol === ProtocolKeys.HYPERLIQUID) {
      return hyperliquidData
    }

    return perpsData
  }, [hyperliquidData, perpsData, protocol])

  const isLoading = useMemo(() => {
    if (protocol === ProtocolKeys.HYPERLIQUID) {
      return hyperliquidLoading
    }

    return isTimeseriesLoading
  }, [hyperliquidLoading, isTimeseriesLoading, protocol])

  const { timeSeriesData, timeSeriesEvents } = useMemo(() => {
    if (isLoading || !data) {
      return {
        timeSeriesData: [],
        timeSeriesEvents: [],
      }
    }

    const mapSeriesData = (data: Record<string, { pnl: number; roi: number }>): TimeSeriesMap => {
      const timeSeriesData = Object.entries(data).map((entry) => ({
        x: new Date(Number(entry[0]) * 1000).getTime(),
        y: entry[1].pnl,
        value: entry[1].roi,
      }))

      return [{ data: timeSeriesData }]
    }

    const mapEventData = (events: TimeSeriesEvents) =>
      Object.entries(events).map(([timestamp, entry]) => ({
        x: timestamp,
        y: data.timeseries[timestamp]?.pnl ?? 0,
        stats: entry,
      }))

    return {
      timeSeriesData: mapSeriesData(data.timeseries),
      timeSeriesEvents: mapEventData(data.events),
    }
  }, [data, isLoading])

  const { formatCurrency } = useCurrencyFormatter()

  const { maxValue, minValue, defaultColor } = useSeriesMinMax(timeSeriesData)

  const { waitTimeInMinutes, hasEnoughData } = useMemo(() => {
    let hasEnoughData = true
    let waitTimeInMinutes = 0

    if (timeSeriesData.length === 0) {
      return { hasEnoughData, waitTimeInMinutes }
    }

    const datapoints = timeSeriesData[0]?.data ?? []

    if (datapoints.length < 3) {
      hasEnoughData = false

      // Calculate the wait time if the timeseries has less than 3 datapoints
      const remainingDataPoints = 3 - datapoints.length
      waitTimeInMinutes = remainingDataPoints * 5
    }

    if (trade.status !== TradeStatus.OPEN) {
      hasEnoughData = true
    }

    return {
      hasEnoughData,
      waitTimeInMinutes,
    }
  }, [timeSeriesData, trade.status])

  const annotations: AnnotationsOptions[] = [
    {
      draggable: "",
      labelOptions: {
        shape: "",
        backgroundColor: "transparent",
        borderColor: "transparent",
        verticalAlign: "bottom",
        allowOverlap: false,
        overflow: "justify",
        crop: true,
        y: -20,
      },
      labels: Object.entries(timeSeriesEvents).map(([, entry]) => ({
        point: {
          xAxis: 0,
          yAxis: 0,
          x: Number(entry.x) * 1000,
          y: entry.y,
        },
        useHTML: true,
        format: `
                <div style="position: relative; display: grid; place-content: center;">
                   <div style="display: flex; flex-direction: column; margin: 0; padding: 0;">
                    ${(entry.stats as unknown as { event_key: string }[])
                      .map(
                        (event, index) => `
                      <div style="position: relative; width: 20px; height: 20px; margin: 0; ${index > 0 ? "margin-top: 4px;" : ""}">
                        <div style="position: absolute; border-radius: 4px; width: 20px; height: 20px; background-color: ${event.event_key === "INCREASE" ? "var(--positive)" : event.event_key === "MODIFY_COLLATERAL" ? "var(--alert" : "var(--destructive)"}; opacity: 0.1; transform: rotate(45deg); top: 50%; left: 50%; transform: translate(-50%, -50%) rotate(45deg);"></div>
                        <div style="position: absolute; width: 100%; height: 100%; display: grid; place-content: center;">
                          <p style="color: ${event.event_key === "INCREASE" ? "var(--positive-foreground)" : event.event_key === "MODIFY_COLLATERAL" ? "var(--alert-foreground)" : "var(--destructive-foreground)"}; font-size: 12px; z-index: 1;">${event.event_key === "INCREASE" ? "I" : event.event_key === "MODIFY_COLLATERAL" ? "M" : "D"}</p>
                        </div>
                      </div>
                    `
                      )
                      .join("")}
                  </div>
                </div>
            `,
      })),
    },
  ]

  const yAxisOptions = {
    ...defaultChartOptions.yAxis,
    min: minValue,
    max: maxValue,
    gridLineWidth: 0,
    minRange: 5000, // Set minimum range to cover the full data span
    labels: { enabled: false },
  }

  function setLabels(
    label1: HTMLElement,
    label2: HTMLElement,
    point?: Highcharts.Point & TimeSeriesPoint
  ) {
    if (!point) return

    const percentage = Number(point.value)

    label1.innerText = formatCurrency(Number(point.y), { precision: 4 })
    label2.innerText = "ROI: " + formatPercentage(percentage)
    label2.className = badgeVariants({
      variant: percentage === 0 ? "secondary" : percentage > 0 ? "positive" : "destructive",
    })

    const pnlColorVal = protocol === ProtocolKeys.HYPERLIQUID ? Number(point.value) : percentage

    label1.className = cn(
      "text-lg lg:text-2xl",
      pnlColorVal > 0
        ? "text-positive-foreground"
        : pnlColorVal < 0
          ? "text-destructive-foreground"
          : "text-muted-foreground"
    )
  }

  function getLabels() {
    const label1 = document.getElementById("label1")
    const label2 = document.getElementById("label2")

    return { label1, label2 }
  }

  const options: Highcharts.Options = {
    ...defaultChartOptions,
    annotations,
    chart: {
      ...defaultChartOptions.chart,
      type: "areaspline",
      marginTop: 16,
      marginLeft: 0,
      marginRight: 0,
      marginBottom: axes ? 20 : 0,
      zooming: { ...zoomingOptions, type: zoom ? "x" : undefined },
      events: {
        load: function () {
          // eslint-disable-next-line @typescript-eslint/no-this-alias
          const chart = this

          const { label1, label2 } = getLabels()

          const resetLabels = () => {
            if (label1 && label2) {
              const lastPoint = chart.series[0]?.data[
                chart.series[0].data.length - 1
              ] as Highcharts.Point & TimeSeriesPoint

              setLabels(label1, label2, lastPoint)
            }
          }

          resetLabels()

          Highcharts.addEvent(
            chart.container,
            "mousemove",
            function (event: Highcharts.PointerEventObject) {
              const point = chart.series[0]?.searchPoint(event, true) as
                | (Highcharts.Point & TimeSeriesPoint)
                | undefined

              const { label1, label2 } = getLabels()

              // Check if point is valid and has defined x and y
              // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
              if (point && label1 && label2 && point.x !== undefined && point.y !== undefined) {
                setLabels(label1, label2, point)
                // lastPoint = lastPoint // Update lastPoint on mousemove
              }
            }
          )

          Highcharts.addEvent(
            chart.container,
            "touchmove",
            function (event: Highcharts.PointerEventObject) {
              const point = chart.series[0]?.searchPoint(event, true) as
                | (Highcharts.Point & TimeSeriesPoint)
                | undefined

              // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
              if (point && label1 && label2 && point.x !== undefined && point.y !== undefined) {
                setLabels(label1, label2, point)
              }
            }
          )

          // Mouseleave event to reset labelsx
          Highcharts.addEvent(chart.container, "mouseleave", function () {
            resetLabels()
          })
        },
      },
    },
    series: timeSeriesData.map((line, index) => {
      const color = line.color ?? defaultColor

      return {
        ...line,
        type: "line",
        id: line.identifier,
        data: line.data,
        color,
        animation: { defer: index * 1000 },
        yAxis: index,
        threshold: 0, // INVERTED APPEARENCE
      }
    }),
    xAxis: {
      ...defaultChartOptions.xAxis,
      margin: 0,
      tickWidth: 0,
      visible: axes,
      type: "datetime",
      dateTimeLabelFormats: { day: "%d %b" },
      crosshair: { dashStyle: "Dash", color: defaultColor },
    },
    yAxis: [
      {
        ...yAxisOptions,
        plotLines: [
          {
            value: 0,
            width: 1,
            color: "var(--muted)",
            dashStyle: "LongDash",
            label: {
              text: "0",
              align: "right",
              style: { color: "var(--muted-foreground)" },
            },
          },
          {
            value: maxValue,
            color: "var(--muted)",
            width: 1,
            dashStyle: "LongDash",
            label: {
              text: formatCurrency(maxValue),
              align: "left",
              style: { color: "var(--muted-foreground)" },
            },
          },
          {
            value: minValue,
            color: "var(--muted)",
            width: 1,
            dashStyle: "LongDash",
            label: {
              text: formatCurrency(minValue),
              align: "left",
              style: { color: "var(--muted-foreground)" },
            },
          },
        ],
      },
      { ...yAxisOptions, opposite: true },
    ],
    plotOptions: {
      areaspline: {
        marker: { radius: 4, lineColor: "var(--muted)", lineWidth: 1 },
      },
    },
    tooltip: {
      ...defaultChartOptions.tooltip,
      enabled: displayTooltip,
      formatter: function (this: Highcharts.TooltipFormatterContextObject) {
        if (!this.points) return ""

        return Highcharts.dateFormat("%d %b %I:%M:%S %p", Number(this.points[0]?.x))
      },
    },
  }

  return (
    <div className="relative flex h-60 shrink-0 flex-col p-4 lg:h-80">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-muted-foreground mb-1">
            Trade {trade.status === TradeStatus.OPEN ? "Unrealised PnL" : "PnL"}
          </p>

          <div className="flex items-center gap-2 font-bold">
            <p id="label1"></p>
            <p id="label2"></p>
          </div>
        </div>

        <FeatureEnabled featureFlag="DEV_ENV">
          <div>
            <TabSwitch
              activeTab={chartType}
              tabs={[
                { label: "Real", value: "real" },
                { label: "Fake", value: "fake" },
              ]}
              onChange={(tab) => setChartType(tab)}
            />
          </div>
        </FeatureEnabled>
      </div>

      {!hasEnoughData ? (
        <NoDataOverlay
          message={`Trade timeseries will be available in ${waitTimeInMinutes} minutes`}
        />
      ) : isLoading ? (
        <div className="grid h-full place-content-center">
          <Loader />
        </div>
      ) : (
        <HighchartsReact highcharts={Highcharts} options={options} />
      )}
    </div>
  )
}

export default TradeChart
