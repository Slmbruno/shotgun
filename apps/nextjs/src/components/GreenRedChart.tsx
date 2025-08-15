import React from "react"
import Highcharts from "highcharts"
import HighchartsReact from "highcharts-react-official"
import AnnotationsFactory from "highcharts/modules/annotations"
import noData from "highcharts/modules/no-data-to-display"

import { useCurrencyFormatter, useSeriesMinMax } from "@shotgun/hooks"

import { TimeSeriesEvent, TimeSeriesMap } from "@shotgun/types/timeSeries"
import { formatPercentage } from "@shotgun/utils/format"

import { defaultChartOptions, zoomingOptions } from "../constants/charts"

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

const GreenRedChart = ({ data, axes = true, zoom = true, displayTooltip = true }: Props) => {
  const { formatCurrency } = useCurrencyFormatter()

  const { maxValue, minValue } = useSeriesMinMax(data)

  // Add small buffer to ensure plot lines are visible
  const range = maxValue - minValue
  const buffer = range * 0.01 // 5% buffer
  const adjustedMin = minValue - buffer
  const adjustedMax = maxValue + buffer

  const yAxisOptions = {
    ...defaultChartOptions.yAxis,
    min: adjustedMin,
    max: adjustedMax,
    gridLineWidth: 0,
    labels: { enabled: false },
    startOnTick: false,
    endOnTick: false,
  }

  const options: Highcharts.Options = {
    ...defaultChartOptions,
    chart: {
      ...defaultChartOptions.chart,
      type: "areaspline",

      backgroundColor: "transparent",
      zooming: { ...zoomingOptions, type: zoom ? "x" : undefined },
    },
    series: data.map((line, index) => {
      const positiveColor = "var(--chart-positive)"
      const negativeColor = "var(--chart-negative)"

      return {
        ...line,
        type: "areaspline",
        id: line.identifier ?? "",
        data: line.data,
        animation: { defer: index * 1000 },
        yAxis: index,
        threshold: 0,
        color: positiveColor,
        lineWidth: 1,
        zones: [
          {
            value: 0,
            color: negativeColor,
            fillColor: {
              linearGradient: { x1: 0, x2: 0, y1: 0, y2: 1 },
              stops: [
                [0, "transparent"],
                [1, "var(--chart-negative-fill)"],
              ],
            },
          },
          {
            color: positiveColor,
            fillColor: {
              linearGradient: { x1: 0, x2: 0, y1: 0, y2: 1 },
              stops: [
                [0, "var(--chart-positive-fill)"],
                [1, "transparent"],
              ],
            },
          },
        ],
      }
    }),
    xAxis: {
      ...defaultChartOptions.xAxis,
      visible: axes,
      type: "datetime",
      margin: 0,
      tickWidth: 0,
      crosshair: {
        dashStyle: "Dash",
      },
      dateTimeLabelFormats: { day: "%d %b" },
    },
    yAxis: [
      {
        ...yAxisOptions,
        plotLines: [
          { value: 0, width: 1, color: "var(--border)", dashStyle: "Dash" },
          { value: maxValue, width: 1, color: "var(--border)", dashStyle: "Dash" },
          { value: minValue, width: 1, color: "var(--border)", dashStyle: "Dash" },
        ],
      },
      {
        ...yAxisOptions,
        opposite: true, // y axis displayed on the opposite side
      },
    ],
    plotOptions: {
      areaspline: {
        marker: { radius: 4, lineColor: "var(--muted)", lineWidth: 1 },
      },
      series: {
        lineWidth: 1,
        marker: { enabled: false },
        animation: { duration: 1000 },
        states: { select: { color: "var(--muted)" } },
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
                        <div>
                          ${formatCurrency(Number(point.y))}
                        </div>
                      `
                      : `
                        <div style="display: flex; align-items: end; gap: 4px">
                          <p>
                            ${
                              // eslint-disable-next-line @typescript-eslint/ban-ts-comment
                              //@ts-expect-error
                              formatCurrency(Number(point.point.value), true)
                            }
                          </p>

                          <p style="color: ${Number(point.y) < 0 ? "var(--destructive)" : "var(--positive)"}; font-size: 0.75rem; ">
                            (${Number(point.y) > 0 ? "+" : ""}${formatPercentage(Number(point.y))})
                          </p>
                        </div>
                      `
                  }
              </div>
          `
        })

        // Fallback
        if (data.length > 1 && data[1]?.data.length === 0) {
          pointsContent += `
            <div>
              <div style="display: flex; align-items: center; gap: 4px">
                <p style="color: var(--foreground-tertiary); font-size: 0.875rem;">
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
                  <p style="color: var(--foreground-tertiary); margin-top: 4px;">
                    ${Highcharts.dateFormat("%d %b %I:%M %p", Number(this.points[0]?.x))}
                  </p>
                </div>
              `
      },
    },
  }

  return <HighchartsReact highcharts={Highcharts} options={options} />
}

export default GreenRedChart
