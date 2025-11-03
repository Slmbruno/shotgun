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
import { PerpsProtocolKeys } from "@shotgun/types/protocols"
import { formatPercentage } from "@shotgun/utils/format"

import { perpsApiBaseUrl } from "~/constants"
import { defaultChartOptions } from "~/constants/charts"

if (typeof Highcharts === "object") {
  HighchartsMore(Highcharts)
  noData(Highcharts)
}

type Props = {
  protocol: PerpsProtocolKeys
  traderAddress: string
}

const PolarChart = ({ traderAddress, protocol }: Props) => {
  const pathname = usePathname()

  const generalStatsQuery = useTraderGeneralStatsQuery(perpsApiBaseUrl, {
    address: traderAddress,
    protocol,
  })

  const data = useMemo(() => {
    const isSpot = pathname.includes("spot")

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

  const options: Highcharts.Options = {
    ...defaultChartOptions,
    chart: {
      ...defaultChartOptions.chart,
      polar: true,
      margin: [0, 50, 0, 50],
    },

    pane: {
      startAngle: 180,
    },
    xAxis: {
      ...defaultChartOptions.xAxis,
      min: 0,
      max: 360,
      lineWidth: 0,
      tickInterval: 360 / data.length,
      gridLineWidth: 1,
      labels: {
        ...(defaultChartOptions.xAxis as Highcharts.XAxisOptions).labels,
        formatter: function () {
          const dataPoint = data[this.pos / (360 / data.length)]

          return dataPoint?.label ?? ""
        },
      },
    },
    yAxis: {
      ...defaultChartOptions.yAxis,
      min: 0,
      max: 100,
      gridLineInterpolation: "polygon",
      tickAmount: 5,
      showFirstLabel: false,
      labels: { enabled: false },
      tickmarkPlacement: "on", // Ensure ticks are placed on the axis
      plotLines: [
        {
          value: 25,
          color: "var(--muted)",
          width: 1,
        },
        {
          value: 50,
          color: "var(--muted)",
          width: 1,
        },
        {
          value: 75,
          color: "var(--muted)",
          width: 1,
        },
        {
          value: 100,
          color: "var(--muted)",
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
          symbol: "square",
          radius: 2,
          fillColor: "var(--secondary)",
          lineWidth: 0,
        },
        lineWidth: 0,
        borderWidth: 0,
      },
      area: {
        fillOpacity: 0.1,
      },
    },
    series: [
      {
        data: data.map((item) => item.value),
        type: "area",
        color: "var(--secondary)",
        lineWidth: 1,
        fillColor: "var(--chart-fill-secondary)",
      },
    ],
  }

  return (
    <div className="bottom-0 left-1/2 mx-auto grid size-[300px] place-content-center lg:absolute lg:-translate-x-1/2">
      {generalStatsQuery.isLoading ? (
        <Loader contained />
      ) : (
        <HighchartsReact options={options} highcharts={Highcharts} />
      )}
    </div>
  )
}

export default PolarChart
