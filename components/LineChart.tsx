import React, { useMemo } from "react"
import Highcharts from "highcharts"
import HighchartsReact from "highcharts-react-official"
import AnnotationsFactory from "highcharts/modules/annotations"
import noData from "highcharts/modules/no-data-to-display"

import { defaultChartOptions, zoomingOptions } from "../constants/charts"
import { useCurrencyFormatter } from "../hooks"
import { TimeSeriesEvent } from "../types/timeSeries"
import { formatPercentage } from "../utils/format"
import { TimeSeriesMap } from "../utils/timeSeries"

if (typeof Highcharts === "object") {
  AnnotationsFactory(Highcharts)
  noData(Highcharts)
}

interface Props {
  data: TimeSeriesMap
  eventsData?: {
    x: string
    y: number
    stats: TimeSeriesEvent
  }[]
  axes?: boolean
  zoom?: boolean
  displayTooltip?: boolean
}

const LineChart = ({ data, axes = true, zoom = true, displayTooltip = true }: Props) => {
  const { formatCurrency } = useCurrencyFormatter()

  //TODO: Refactor this to a separate function used everywhere
  const { maxValue, minValue, defaultColor } = useMemo(() => {
    let isNegative = false
    let maxValue = 0
    let minValue = Number.MAX_VALUE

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

    return { maxValue, minValue, defaultColor: isNegative ? "#E57070" : "#80C69A" }
  }, [data])

  const yAxisOptions = {
    title: { text: "" },
    min: minValue,
    max: maxValue,
    gridLineWidth: 0,
    labels: { enabled: false },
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
      visible: axes,
      type: "datetime",
      tickWidth: 0,
      lineColor: "#A9B0D1",
      crosshair: {
        dashStyle: "Dash",
        color: defaultColor,
      },
      dateTimeLabelFormats: { day: "%d %b" },
      labels: {
        y: 16,
        padding: 0,
        style: { fontSize: "12px", color: "#A9B0D1" },
      },
      margin: 0,
    },
    yAxis: [
      {
        ...yAxisOptions,
        plotLines: [{ value: 0, width: 1, color: "#21263D" }],
      },
      {
        ...yAxisOptions,
        opposite: true, // y axis displayed on the opposite side
      },
    ],
    plotOptions: {
      areaspline: {
        marker: { radius: 4, lineColor: "#666666", lineWidth: 1 },
      },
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
        let pointsContent = ""

        if (!this.points) return ""

        this.points.forEach((point) => {
          pointsContent += `
              <div>
                  ${
                    data.length === 1
                      ? `
                        <div style="color: #ECEFF6; font-size: 0.875rem;">
                          ${formatCurrency(Number(point.y))}
                        </div>
                      `
                      : `
                        <div style="display: flex; align-items: end; gap: 4px">
                          <p style="color: #ECEFF6; font-size: 0.875rem;">
                            ${
                              // eslint-disable-next-line @typescript-eslint/ban-ts-comment
                              //@ts-expect-error
                              formatCurrency(Number(point.point.value), true)
                            }
                          </p>

                          <p style="color: ${Number(point.y) < 0 ? "#FA4D56" : "#4DFA8C"}; font-size: 0.75rem; ">
                            (${Number(point.y) > 0 ? "+" : ""}${formatPercentage(Number(point.y))})
                          </p>
                        </div>
                      `
                  }
              </div>
          `
        })

        // Fallback
        if (data.length > 1 && data[1].data.length === 0) {
          pointsContent += `
            <div>
              <div style="display: flex; align-items: center; gap: 4px">
                <p style="color: #606B83; font-size: 0.875rem;">
                  (Not Found)
                </p>
              </div>
            </div>
          `
        }

        return `
                <div>
                  <div style="display: flex; flex-direction: column; justify-items: center; gap: 8px;">
                    ${pointsContent}
                  </div>
                  <p style="color: #606B83; margin-top: 4px;">
                    ${Highcharts.dateFormat("%d %b %I:%M %p", Number(this.points[0].x))}
                  </p>
                </div>
              `
      },
    },
  }

  return <HighchartsReact highcharts={Highcharts} options={options} />
}

export default LineChart
