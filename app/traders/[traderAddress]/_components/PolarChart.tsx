"use client"

import React, { useMemo } from "react"
import Highcharts from "highcharts"
import HighchartsReact from "highcharts-react-official"
import HighchartsMore from "highcharts/highcharts-more"
import noData from "highcharts/modules/no-data-to-display"

import { useTraderGeneralStatsQuery } from "../../hooks"

import Loader from "~/components/Loader"

import { defaultChartOptions } from "~/constants/charts"
import { ProtocolKeys } from "~/constants/protocols"
import { statsKeysLabelMap, TierStatsKeys } from "~/types"
import { formatPercentage } from "~/utils/format"

if (typeof Highcharts === "object") {
  HighchartsMore(Highcharts)
  noData(Highcharts)
}

type Props = {
  protocol: ProtocolKeys | null
  traderAddress: string
}

const PolarChart = ({ traderAddress, protocol }: Props) => {
  const generalStatsQuery = useTraderGeneralStatsQuery(traderAddress, protocol)

  const data = useMemo(() => {
    if (!generalStatsQuery.data) return []

    const totalTraders = generalStatsQuery.data.trader_comparisons.total_traders

    function calcPercentage(val: number) {
      return 100 - (val / totalTraders) * 100
    }
    return Object.entries(generalStatsQuery.data.trader_comparisons)
      .filter((e) => e[0] !== "total_traders" && e[0] !== "win_rate" && e[0] !== "profit_rate")
      .map(([key, value]) => {
        const label = statsKeysLabelMap[key as TierStatsKeys]

        return { label, value: calcPercentage(value) }
      })
  }, [generalStatsQuery.data])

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
        style: { color: "#fff" },
        formatter: function () {
          const dataPoint = data[this.pos / (360 / data.length)]

          return dataPoint?.label
        },
      },
    },
    yAxis: {
      min: 0,
      max: 100,
      gridLineWidth: 1,
      gridLineColor: "#21263D",
      gridLineInterpolation: "polygon",
      tickAmount: 1,
      showFirstLabel: false,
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
        // pointStart: 180,
        pointInterval: 360 / data.length,
        marker: {
          enabled: false, // Disable point markers
        },
      },
      column: {
        pointPadding: 0,
        groupPadding: 0,
      },
    },
    series: [
      {
        data: data.map((item) => item.value),
        type: "area",
        color: "#6091F1",
        lineWidth: 1,
        fillColor: "rgba(96, 145, 241, 0.1)",
      },
    ],
  }

  return (
    <div className="relative grid size-60 place-content-center">
      {generalStatsQuery.isLoading ? (
        <Loader />
      ) : (
        <>
          <div className="absolute-center size-60 rounded-full bg-[radial-gradient(50%_50%_at_50%_50%,_rgba(110,_122,_173,_0.3)_0%,_rgba(19,_21,_32,_0)_100%)]" />

          <HighchartsReact options={options} highcharts={Highcharts} />
        </>
      )}
    </div>
  )
}

export default PolarChart
