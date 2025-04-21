"use client"

import React, { useMemo } from "react"
import Highcharts from "highcharts"
import HighchartsReact from "highcharts-react-official"
import noData from "highcharts/modules/no-data-to-display"

import { ReferralTimeSeries } from "@shotgun/types/referrals"
import { TimeSeriesPoint } from "@shotgun/types/timeSeries"
import { formatAmount } from "@shotgun/utils/format"

import { defaultChartOptions } from "../../../constants/charts"

if (typeof Highcharts === "object") {
  noData(Highcharts)
}

type Props = {
  data: ReferralTimeSeries | undefined
}

const ReferralsChart = ({ data }: Props) => {
  const { tier1Series, tier2Series, cummulativeSeries } = useMemo(() => {
    const tier1Series: TimeSeriesPoint[] = []
    const tier2Series: TimeSeriesPoint[] = []
    const cummulativeSeries: TimeSeriesPoint[] = []

    let cummulative = 0

    Object.entries(data ?? []).forEach(([timestamp, { first_tier, second_tier }]) => {
      const timestampInMiliseconds = Number(timestamp) * 1000

      if (first_tier) {
        tier1Series.push({ x: timestampInMiliseconds, y: first_tier })
        cummulative += Number(first_tier)
      }

      if (second_tier) {
        tier2Series.push({ x: timestampInMiliseconds, y: second_tier })
        cummulative += Number(second_tier)
      }

      if (first_tier || second_tier) {
        cummulativeSeries.push({ x: timestampInMiliseconds, y: cummulative })
      }
    })

    return { tier1Series, tier2Series, cummulativeSeries }
  }, [data])

  const yAxisOptions = {
    title: { text: "" },
    min: 0,
    allowDecimals: false,
    gridLineColor: "#FAFAFA0D",
    labels: { style: { color: "#B2B5B3" } },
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
      type: "datetime",
      labels: { style: { color: "#B2B5B3" } },
      dateTimeLabelFormats: { day: "%d %H:%M" },
    },
    yAxis: [{ ...yAxisOptions }, { ...yAxisOptions, opposite: true }],
    series: [
      {
        name: "Tier 1 - Daily",
        type: "column",
        color: "#9596D1",
        stack: 0,
        borderWidth: 0,
        borderRadius: 0,
        yAxis: 0,
        data: tier1Series,
      },
      {
        name: "Tier 2 - Daily",
        type: "column",
        color: "#ACDF94",
        stack: 0,
        borderWidth: 0,
        borderRadius: 0,
        yAxis: 0,
        data: tier2Series,
      },
      {
        name: "Cum. Users",
        type: "line",
        yAxis: 1,
        color: "#97E930",
        marker: { enabled: false },
        data: cummulativeSeries,
      },
    ],
    plotOptions: { column: { stacking: "normal", pointWidth: 8 } },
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

                <p style="color: #ECEFF6; font-size: 0.875rem;">
                  ${point.series.name}:
                </p>
              </div>

              <p style="font-size: 0.75rem;">
               ${formatAmount(Number(point.y), { decimals: 0 })}
              </p>
            </div>
        `
        })

        return `
            <div>
              <p style="color: #606B83; margin-bottom: 4px;">
                ${Highcharts.dateFormat("%d %b %I:%M %p", Number(this.points[0]?.x))}
              </p>
              
              <div style="display: flex; flex-direction: column; justify-items: center; gap: 8px;">
                ${pointsContent}
              </div>
            </div>
        `
      },
    },
  }

  return <HighchartsReact highcharts={Highcharts} options={options} />
}

export default ReferralsChart
