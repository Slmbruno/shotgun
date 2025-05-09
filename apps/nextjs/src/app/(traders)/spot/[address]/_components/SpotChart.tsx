import React, { useMemo } from "react"
import { UseQueryResult } from "@tanstack/react-query"
import Highcharts, { AnnotationsOptions } from "highcharts"
import HighchartsReact from "highcharts-react-official"
import AnnotationsFactory from "highcharts/modules/annotations"
import noData from "highcharts/modules/no-data-to-display"
import { parseAsStringEnum, useQueryState } from "nuqs"

import { useCurrencyFormatter, useSeriesMinMax } from "@shotgun/hooks"
import { useSpotTradeDetailsTimeSeriesQuery } from "@shotgun/hooks/spot"

import Loader from "~/components/Loader"
import { TabSwitch } from "~/components/ui"

import { SpotTier } from "@shotgun/types"
import { ChainKeys } from "@shotgun/types/chains"
import { TokenAction } from "@shotgun/types/spot"
import { TimeSeriesMap, TimeSeriesPoint } from "@shotgun/types/timeSeries"
import { cn } from "@shotgun/utils"

import { spotApiBaseUrl } from "~/constants"
import { defaultChartOptions, zoomingOptions } from "~/constants/charts"

if (typeof Highcharts === "object") {
  AnnotationsFactory(Highcharts)
  noData(Highcharts)
}

interface Props {
  query: UseQueryResult<TokenAction, Error>
}

const SpotChart = ({ query }: Props) => {
  const [tier, setTier] = useQueryState(
    "tier",
    parseAsStringEnum(Object.values(SpotTier)).withDefault(SpotTier.MONTH)
  )

  const { data, isLoading } = useSpotTradeDetailsTimeSeriesQuery(
    spotApiBaseUrl,
    {
      chain: ChainKeys.SOLANA,
      tokenAddress: query.data?.token.token_address ?? "",
      walletAddress: query.data?.wallet_address ?? "",
      tier,
    },
    { enabled: !!query.data }
  )

  const { timeSeriesData, eventsData } = useMemo(() => {
    if (isLoading || !data)
      return {
        timeSeriesData: [],
        eventsData: [],
      }

    const mapSeriesData = (data: Record<string, number>): TimeSeriesMap => {
      const timeSeriesData = Object.entries(data).map((entry) => {
        return {
          x: new Date(Number(entry[0]) * 1000).getTime(),
          y: entry[1],
          value: entry[1],
        }
      })

      return [{ data: timeSeriesData }]
    }

    const mapEventData = (events: Record<string, { number_buys: number; number_sells: number }>) =>
      Object.entries(events).map(([timestamp, entry]) => ({
        x: timestamp,
        y: data.timeseries[timestamp] ?? 0,
        stats: entry,
      }))

    const result = {
      timeSeriesData: mapSeriesData(data.timeseries),
      eventsData: mapEventData(data.events),
    }

    return result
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

    return {
      hasEnoughData,
      waitTimeInMinutes,
    }
  }, [timeSeriesData])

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
      labels: Object.entries(eventsData).map(([, entry]) => ({
        point: {
          xAxis: 0,
          yAxis: 0,
          x: Number(entry.x) * 1000,
          y: entry.y,
        },
        useHTML: true,
        format: `
        
       <div style="position: relative; display: grid; place-content: center;">
                   <div style="display: flex; flex-direction: column; margin: 0; padding: 0;">                    ${
                     entry.stats.number_buys > 0
                       ? `
                    <div style="position: relative; display: grid; place-content: center;">
                        <div style="position: absolute; border-radius: 4px; width: 20px; height: 20px; background-color: var(--positive); opacity: 0.1; transform: rotate(45deg); top: 50%; left: 50%; transform: translate(-50%, -50%) rotate(45deg);"></div>
                        <div style="position: absolute; width: 100%; height: 100%; display: grid; place-content: center;">
                          <p style="color: var(--positive-foreground); font-size: 12px; z-index: 1;">B</p>
                        </div>
                    </div>`
                       : ""
                   }
                    ${
                      entry.stats.number_sells > 0
                        ? `
                    <div style="position: relative; display: grid; place-content: center;">
                        <div style="position: absolute; border-radius: 4px; width: 20px; height: 20px; background-color: var(--destructive); opacity: 0.1; transform: rotate(45deg); top: 50%; left: 50%; transform: translate(-50%, -50%) rotate(45deg);"></div>
                        <div style="position: absolute; width: 100%; height: 100%; display: grid; place-content: center;">
                          <p style="color: var(--destructive-foreground); font-size: 12px; z-index: 1;">S</p>
                        </div>
                    </div>`
                        : ""
                    }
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

  function setLabels(label1: HTMLElement, point: Highcharts.Point & TimeSeriesPoint) {
    label1.innerText = formatCurrency(Number(point.y), { precision: 6 })
    label1.className = cn("text-lg lg:text-3xl")
  }

  function getLabels() {
    const label1 = document.getElementById("label1")

    return { label1 }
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
      marginBottom: 20,
      zooming: { ...zoomingOptions, type: "x" },
      events: {
        load: function () {
          // eslint-disable-next-line @typescript-eslint/no-this-alias
          const chart = this

          const { label1 } = getLabels()

          const resetLabels = () => {
            if (label1 && chart.series[0]) {
              const lastPoint = chart.series[0].data[
                chart.series[0].data.length - 1
              ] as Highcharts.Point & TimeSeriesPoint

              setLabels(label1, lastPoint)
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

              const { label1 } = getLabels()

              // Check if point is valid and has defined x and y
              // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
              if (point && label1 && point.x !== undefined && point.y !== undefined) {
                setLabels(label1, point)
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
              if (point && label1 && point.x !== undefined && point.y !== undefined) {
                setLabels(label1, point)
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
      visible: true,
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
      enabled: true,
      formatter: function (this: Highcharts.TooltipFormatterContextObject) {
        if (!this.points) return ""

        return Highcharts.dateFormat("%d %b %I:%M %p", Number(this.points[0]?.x))
      },
    },
  }

  return (
    <div className="border-border-background relative flex h-60 shrink-0 flex-col border-t p-4 lg:h-80 lg:border-none">
      <div className="flex justify-between">
        <div className="flex items-end gap-2 font-bold">
          <p id="label1"></p>
        </div>

        <TabSwitch
          activeTab={tier}
          className="w-fit"
          onChange={(val) => setTier(val)}
          tabs={[
            { label: "7D", value: SpotTier.WEEK },
            { label: "30D", value: SpotTier.MONTH },
          ]}
        />
      </div>

      {!hasEnoughData ? (
        <div className="grid h-full place-content-center">
          <p className="text-muted-foreground text-center">
            Trade timeseries will be available in {waitTimeInMinutes} minutes
          </p>
        </div>
      ) : isLoading ? (
        <Loader contained />
      ) : (
        <HighchartsReact highcharts={Highcharts} options={options} />
      )}
    </div>
  )
}

export default SpotChart
