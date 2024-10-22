import React, { useMemo } from "react"
import Highcharts, { AnnotationsOptions } from "highcharts"
import HighchartsReact from "highcharts-react-official"
import AnnotationsFactory from "highcharts/modules/annotations"
import noData from "highcharts/modules/no-data-to-display"

import { defaultChartOptions, zoomingOptions } from "../../../constants/charts"
import { useCurrencyFormatter } from "../../../hooks"
import { TradeStatus } from "../../../types"
import { TimeSeriesEvent } from "../../../types/timeSeries"
import { cn } from "../../../utils"
import { formatPercentage } from "../../../utils/format"
import { TimeSeriesMap, TimeSeriesPoint } from "../../../utils/timeSeries"
import Loading from "../../loading"

if (typeof Highcharts === "object") {
  AnnotationsFactory(Highcharts)
  noData(Highcharts)
}

interface Props {
  data: TimeSeriesMap
  tradeStatus: TradeStatus
  eventsData?: {
    x: string
    y: number
    stats: TimeSeriesEvent
  }[]
  isLoading: boolean
  axes?: boolean
  zoom?: boolean
  displayTooltip?: boolean
}

const TradeChart = ({
  data,
  tradeStatus,
  eventsData,
  axes = true,
  isLoading,
  zoom = true,
  displayTooltip = true,
}: Props) => {
  const { formatCurrency } = useCurrencyFormatter()

  const { maxValue, minValue, waitTimeInMinutes, defaultColor, hasEnoughData } = useMemo(() => {
    let isNegative = false
    let maxValue = 0
    let minValue = Number.MAX_VALUE

    let hasEnoughData = true
    let waitTimeInMinutes = 0

    if (data.length === 0) {
      return {
        maxValue,
        minValue,
        hasEnoughData,
        waitTimeInMinutes,
        defaultColor: isNegative ? "#E57070" : "#80C69A",
      }
    }

    const datapoints = data[0].data

    if (datapoints.length < 3) {
      hasEnoughData = false

      // Calculate the wait time if the timeseries has less than 3 datapoints
      const remainingDataPoints = 3 - datapoints.length // Calculate how many points are needed to reach 3
      waitTimeInMinutes = remainingDataPoints * 5 // Since each point arrives in a 5-minute interval
    }

    data.forEach((timeseries, index) => {
      if (timeseries.data.length === 0) return

      const datapoints = timeseries.data

      let initialValue = datapoints[0].y
      const latestValue = datapoints[datapoints.length - 1].y

      // calculates min values from timeseries
      datapoints.forEach((entry) => {
        // entry.y bugs because 0 is falsy
        const yValue = Number(entry.y)

        if (entry && entry.y !== null && entry.y !== undefined) {
          if (yValue < minValue) {
            minValue = yValue
          }

          if (yValue > maxValue) {
            maxValue = yValue
          }

          if (initialValue === null) {
            initialValue = yValue
          }
        }
      })

      if (index === 0) {
        isNegative = Number(latestValue) < Number(initialValue)
      }
    })

    return {
      maxValue,
      minValue,
      hasEnoughData,
      waitTimeInMinutes,
      defaultColor: isNegative ? "#E57070" : "#80C69A",
    }
  }, [data])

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
        style: {
          color: "#606B83",
          fontSize: "12px",
        },
        y: -20,
      },
      labels: Object.entries(eventsData || {}).map(([, entry]) => ({
        point: {
          xAxis: 0,
          yAxis: 0,
          x: Number(entry.x) * 1000,
          y: entry.y,
        },
        useHTML: true,
        // format: `
        //      <div style="display: flex; flex-direction: column; align-items: center; color: white; font-size: 12px; gap: 2px;">
        //           <p style="color: #606B83; font-size: 0.875rem;">${formatCurrency(entry.stats.event_data.size_delta)}</p>
        //           <div style="width: 16px; height: 16px">
        //             ${
        //               entry.stats.event_key === 'INCREASE'
        //                 ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke="#606B83" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        //                             <path d="M8 13V3M3 8l5-5 5 5"/>
        //                           </svg>`
        //                 : `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke="#606B83" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        //                             <path d="M8 3v10M3 8l5 5 5-5"/>
        //                           </svg>`
        //             }
        //           </div>
        //       </div>
        //     `,
        format: `
                <div style="position: relative; display: grid; place-content: center;">
                    <div style="position: absolute; border-radius: 4px; width: 20px; height: 20px; background-color: ${entry.stats.event_key === "INCREASE" ? "#51B8774D" : "#E152524D"}; transform: rotate(45deg); top: 50%; left: 50%; transform: translate(-50%, -50%) rotate(45deg);"></div>
                    <p style="color: white; font-size: 12px; zIndex: 1;">
                        ${entry.stats.event_key === "INCREASE" ? "B" : "S"}
                    </p>
                </div>
            `,
      })),
    },
  ]

  const yAxisOptions = {
    title: { text: "" },
    min: minValue,
    max: maxValue,
    gridLineWidth: 0,
    minRange: 5000, // Set minimum range to cover the full data span
    labels: { enabled: false },
  }

  function setLabels(
    label1: HTMLElement,
    label2: HTMLElement,
    point: Highcharts.Point & TimeSeriesPoint
  ) {
    const percentage = Number(point.value)

    label1.innerText = formatCurrency(Number(point.y))
    label2.innerText = "(" + formatPercentage(percentage) + ")"
    label2.className = cn(
      "text-sm lg:text-xl",
      percentage > 0 ? "text-[#80C69A]" : "text-[#E57070]"
    )
    label1.className = cn(
      "text-lg lg:text-3xl",
      percentage > 0 ? "text-[#80C69A]" : "text-[#E57070]"
    )
  }

  function getLabels() {
    const label1 = document.getElementById("label1")
    const label2 = document.getElementById("label2")

    return { label1, label2 }
  }

  const options: Highcharts.Options = {
    ...defaultChartOptions,
    chart: {
      ...defaultChartOptions.chart,
      type: "areaspline",
      marginLeft: 0,
      marginRight: 0,
      marginBottom: axes ? 20 : 0,
      zooming: { ...zoomingOptions, type: zoom ? "x" : undefined },
      events: {
        load: function () {
          // eslint-disable-next-line @typescript-eslint/no-this-alias
          const chart = this

          const { label1, label2 } = getLabels()

          let lastPoint = chart.series[0].data[
            chart.series[0].data.length - 1
          ] as Highcharts.Point & TimeSeriesPoint

          if (label1 && label2) {
            setLabels(label1, label2, lastPoint)
          }

          Highcharts.addEvent(
            chart.container,
            "mousemove",
            function (event: Highcharts.PointerEventObject) {
              const point = chart.series[0].searchPoint(event, true) as Highcharts.Point &
                TimeSeriesPoint

              const { label1, label2 } = getLabels()

              // Check if point is valid and has defined x and y
              if (point && label1 && label2 && point.x !== undefined && point.y !== undefined) {
                setLabels(label1, label2, point)
                lastPoint = point // Update lastPoint on mousemove
              }
            }
          )

          Highcharts.addEvent(
            chart.container,
            "touchmove",
            function (event: Highcharts.PointerEventObject) {
              const point = chart.series[0].searchPoint(event, true) as Highcharts.Point &
                TimeSeriesPoint

              // Check if point is valid and has defined x and y
              if (point && label1 && label2 && point.x !== undefined && point.y !== undefined) {
                setLabels(label1, label2, point)
                lastPoint = point // Update lastPoint on mousemove
              }
            }
          )

          // Mouseleave event to reset labels
          Highcharts.addEvent(chart.container, "mouseleave", function () {
            const { label1, label2 } = getLabels()

            console.log("label1", label1)
            console.log("label2", label2)
            console.log("lastPoint", lastPoint)
            if (label1 && label2 && lastPoint) {
              setLabels(label1, label2, lastPoint)
            }
          })
        },
      },
    },
    series: data.map((line, index) => {
      const color = line.color || defaultColor

      const fillColorStart = Highcharts.color(color).setOpacity(0.1).get().toString()
      // const fillColorEnd = Highcharts.color(color).setOpacity(0).get().toString()

      return {
        ...line,
        type: "areaspline",
        id: String((line as any).identifier),
        data: line.data,
        color,
        animation: { defer: index * 1000 }, // animation delay
        yAxis: index,
        threshold: 0, // INVERTED APPEARENCE
        zones: [
          {
            value: 0,
            fillColor: {
              linearGradient: { x1: 0, x2: 0, y1: 0, y2: 1 },
              stops: [
                [0, "transparent"],
                [1, fillColorStart],
              ],
            },
          },
          {
            fillColor: {
              linearGradient: { x1: 0, x2: 0, y1: 0, y2: 1 },
              stops: [
                [0, fillColorStart],
                [1, "transparent"],
              ],
            },
          },
        ],
      }
    }),
    xAxis: {
      margin: 0,
      tickWidth: 0,
      visible: axes,
      type: "datetime",
      lineColor: "#606B83",
      dateTimeLabelFormats: { day: "%d %b" },
      crosshair: {
        dashStyle: "Dash",
        color: defaultColor,
      },
      labels: {
        y: 16,
        padding: 0,
        style: { fontSize: "12px", color: "#606B83" },
      },
    },
    yAxis: [
      {
        ...yAxisOptions,
        plotLines: [
          {
            value: 0,
            width: 1,
            color: "#2D3247",
            dashStyle: "LongDash",
            label: {
              text: "0",
              align: "right",
              style: { color: "#606B83" },
            },
          },
          {
            value: maxValue,
            color: "#21263D",
            width: 1,
            dashStyle: "LongDash",
            label: {
              text: formatCurrency(maxValue),
              align: "left",
              style: { color: "#606B83" },
            },
          },
          {
            value: minValue,
            color: "#21263D",
            width: 1,
            dashStyle: "LongDash",
            label: {
              text: formatCurrency(minValue),
              align: "left",
              style: { color: "#606B83" },
            },
          },
        ],
      },
      {
        ...yAxisOptions,
        opposite: true, // y axis displayed on the opposite side
      },
    ],
    annotations: annotations,
    plotOptions: {
      areaspline: {
        marker: { radius: 4, lineColor: "#666666", lineWidth: 1 },
      },
      //TODO CHECK IF NECESSARY
      series: {
        lineWidth: 1,
        marker: { enabled: false },
        animation: { duration: 1000 },
        threshold: null,
        states: { select: { color: "#A9B0D1" } },
      },
    },
    tooltip: {
      ...defaultChartOptions.tooltip,
      enabled: displayTooltip,
      formatter: function (this: Highcharts.TooltipFormatterContextObject) {
        if (!this.points) return ""

        return `
                <p style="color: #606B83;">
                  ${Highcharts.dateFormat("%d %b %I:%M %p", Number(this.points[0].x))}
                </p>
              `
      },
    },
  }

  return (
    <div className="relative flex h-60 flex-col border-t border-border-background p-4 lg:border-none">
      <div>
        <p>Trade {tradeStatus === TradeStatus.OPEN ? "Unrealised PnL" : "PnL"}</p>

        <div className="flex items-end gap-2 font-semibold">
          <p id="label1"></p>
          <p id="label2"></p>
        </div>
      </div>

      {!hasEnoughData ? (
        <div className="grid h-full place-content-center">
          <p className="text-center text-text-muted">
            Trade timeseries will be available in {waitTimeInMinutes} minutes
          </p>
        </div>
      ) : isLoading ? (
        <div className="grid place-content-center">
          <Loading />
        </div>
      ) : (
        <HighchartsReact highcharts={Highcharts} options={options} />
      )}
    </div>
  )
}

export default TradeChart
