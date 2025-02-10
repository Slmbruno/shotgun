"use client"

import React, { useMemo } from "react"
import { usePathname } from "next/navigation"
import Highcharts from "highcharts"
import HighchartsReact from "highcharts-react-official"
import HighchartsMore from "highcharts/highcharts-more"
import noData from "highcharts/modules/no-data-to-display"

import { useTraderGeneralStatsQuery } from "@shotgun/hooks/perps"

import Loader from "~/components/Loader"

import { statsKeysLabelMap, TierStatsKeys } from "@shotgun/types"
import { ProtocolKeys } from "@shotgun/types/protocols"
import { formatPercentage } from "@shotgun/utils/format"

import { apiBaseUrl } from "~/constants"
import { defaultChartOptions } from "~/constants/charts"

if (typeof Highcharts === "object") {
  HighchartsMore(Highcharts)
  noData(Highcharts)
}

type Props = {
  protocol: ProtocolKeys | null
  traderAddress: string
}

const PolarChart = ({ traderAddress, protocol }: Props) => {
  const pathname = usePathname()

  const generalStatsQuery = useTraderGeneralStatsQuery(apiBaseUrl, {
    address: traderAddress,
    protocol,
  })

  const data = useMemo(() => {
    const isSpot = pathname.includes("spots")

    if (!generalStatsQuery.data) return []

    const totalTraders = isSpot ? 1000 : generalStatsQuery.data.trader_comparisons.total_traders

    function calcPercentage(val: number) {
      return 100 - (val / totalTraders) * 100
    }

    if (isSpot)
      return Object.entries({
        avg_leverage: 123,
        avg_volume: 4,
        pnl: 87,
        roi: 50,
        trade_count: 89,
      }).map(([key, value]) => {
        const label = statsKeysLabelMap[key as TierStatsKeys]

        return { label, value: calcPercentage(value) }
      })

    return Object.entries(generalStatsQuery.data.trader_comparisons)
      .filter((e) => e[0] !== "total_traders" && e[0] !== "win_rate" && e[0] !== "profit_rate")
      .map(([key, value]) => {
        const label = statsKeysLabelMap[key as TierStatsKeys]

        return { label, value: calcPercentage(Number(value)) }
      })
  }, [generalStatsQuery.data, pathname])

  console.log("data", data)
  const options: Highcharts.Options = {
    ...defaultChartOptions,
    chart: {
      ...defaultChartOptions.chart,
      polar: true,
      margin: [30, 30, 30, 30],
    },
    xAxis: {
      min: 0,
      max: 360,
      lineColor: "#21263D",
      tickInterval: 360 / data.length,
      gridLineColor: "#21263D",
      gridLineWidth: 1,
      gridLineDashStyle: "LongDash",
      labels: {
        style: { color: "#ABAEB9" },
        formatter: function () {
          const dataPoint = data[this.pos / (360 / data.length)]

          return dataPoint?.label ?? ""
        },
      },
    },
    yAxis: {
      min: 0,
      max: 100,
      gridLineColor: "#21263D",
      gridLineInterpolation: "polygon",
      tickAmount: 1,
      showFirstLabel: false,
      tickmarkPlacement: "on", // Ensure ticks are placed on the axis
      plotLines: [
        {
          value: 25,
          color: "#21263D",
          width: 1,
        },
        {
          value: 50,
          color: "#21263D",
          width: 1,
        },
        {
          value: 75,
          color: "#21263D",
          width: 1,
        },
        {
          value: 100,
          color: "#21263D",
          width: 1,
        },
      ],
    },
    tooltip: {
      ...defaultChartOptions.tooltip,
      formatter: function (this: Highcharts.TooltipFormatterContextObject) {
        return `
                <div>
                  <div style="display: flex; flex-direction: column; justify-items: center; gap: 8px;">
                    Higher than ${formatPercentage(this.y)}
                  </div>
                </div>
              `
      },
    },
    plotOptions: {
      series: {
        pointInterval: 360 / data.length,
        marker: {
          enabled: false,
        },
        lineWidth: 0, // Remove the outer line
        borderWidth: 0, // Remove any border
      },
      area: {
        fillOpacity: 0.1,
      },
    },
    series: [
      {
        data: data.map((item) => item.value),
        type: "area",
        color: "#6091F1",
        lineWidth: 1,
        fillColor: "rgba(96,145,241,0.1)",
      },
    ],
  }

  return (
    <div className="relative m-auto grid size-56 place-content-center">
      {generalStatsQuery.isLoading ? (
        <Loader />
      ) : (
        <HighchartsReact options={options} highcharts={Highcharts} />
      )}
    </div>
  )
}

export default PolarChart
