"use client"

import React, { useMemo } from "react"
import Highcharts from "highcharts"
import HighchartsReact from "highcharts-react-official"
import noData from "highcharts/modules/no-data-to-display"

import { TimeSeriesResponse } from "@shotgun/types/timeSeries"
import { formatAmount, lamportsToSol } from "@shotgun/utils/format"

import { defaultChartOptions } from "../../../../constants/charts"

if (typeof Highcharts === "object") {
  noData(Highcharts)
}

type Props = {
  data: TimeSeriesResponse | undefined
}

const TimeseriesChart = ({ data }: Props) => {
  const getDecimals = (n: number): number => {
    const s = n.toString()
    const i = s.indexOf(".")
    return i === -1 ? 0 : Math.min(s.length - i - 1, 9)
  }

  const { maxDecimals, dailySeries, cumulativeSeries, maxY } = useMemo(() => {
    if (!data) {
      return {
        maxDecimals: 2,
        dailySeries: [],
        cumulativeSeries: [],
        maxY: undefined,
      }
    }

    let maxDecimals = 2
    const dailySeries: { x: number; y: number }[] = []
    const cumulativeSeries: { x: number; y: number }[] = []
    let cumulative = 0

    Object.entries(data).forEach(([timestamp, value]) => {
      const timestampInMilliseconds = Number(timestamp) * 1000
      const solValue = lamportsToSol(Number(value ?? 0))

      const dec = getDecimals(solValue)
      if (dec > maxDecimals) maxDecimals = dec

      dailySeries.push({ x: timestampInMilliseconds, y: solValue })
      cumulative += solValue
      cumulativeSeries.push({ x: timestampInMilliseconds, y: cumulative })
    })

    const allY = [...dailySeries.map((d) => d.y), ...cumulativeSeries.map((d) => d.y)]
    const maxY = allY.length === 0 ? undefined : Math.max(...allY)

    return { maxDecimals, dailySeries, cumulativeSeries, maxY }
  }, [data])

  const yAxisOptions = {
    ...defaultChartOptions.yAxis,
    min: 0,
    max: maxY,
    allowDecimals: true,
  }

  const options: Highcharts.Options = {
    ...defaultChartOptions,
    chart: {
      ...defaultChartOptions.chart,
      type: "column",
    },
    legend: {
      ...defaultChartOptions.legend,
      enabled: true,
    },
    xAxis: {
      ...defaultChartOptions.xAxis,
      type: "datetime",
      dateTimeLabelFormats: { day: "%d %b" },
    },
    yAxis: [{ ...yAxisOptions }, { ...yAxisOptions, opposite: true }],
    tooltip: {
      ...defaultChartOptions.tooltip,
      formatter: function (this: Highcharts.TooltipFormatterContextObject) {
        let pointsContent = ""

        if (!this.points) return ""

        this.points.forEach((point) => {
          pointsContent += `
            <div style="display: flex; align-items: center; gap: 16px; justify-content: space-between;">
              <div style="display: flex; align-items: center; gap: 4px; justify-content: space-between;">
                <span style="display: inline-block; width: 8px; height: 8px; border-radius: 2px; background-color: ${
                  // eslint-disable-next-line @typescript-eslint/no-base-to-string, @typescript-eslint/restrict-template-expressions
                  point.series.color
                };"></span>

                <p style="color: var(--foreground-tertiary); font-size: 0.875rem;">
                  ${point.series.name}:
                </p>
              </div>

              <p style="font-size: 0.75rem;">
               ${formatAmount(Number(point.y), { decimals: maxDecimals })} SOL
              </p>
            </div>
        `
        })

        return `
            <div>
              <p style="color: var(--foreground-tertiary); margin-bottom: 4px;">
                ${Highcharts.dateFormat("%d %b %I:%M %p", Number(this.points[0]?.x))}
              </p>
              
              <div style="display: flex; flex-direction: column; justify-items: center; gap: 8px;">
                ${pointsContent}
              </div>
            </div>
        `
      },
    },
    series: [
      {
        name: "Daily - SOL",
        type: "column",
        color: "var(--chart-3)",
        stack: 0,
        borderWidth: 0,
        borderRadius: 0,
        yAxis: 0,
        data: dailySeries,
      },
      {
        name: "Cumulative SOL",
        type: "line",
        yAxis: 1,
        color: "var(--primary)",
        marker: { enabled: false },
        data: cumulativeSeries,
      },
    ],
    plotOptions: { column: { stacking: "normal", pointWidth: 8 } },
  }

  return <HighchartsReact highcharts={Highcharts} options={options} />
}

export default TimeseriesChart
