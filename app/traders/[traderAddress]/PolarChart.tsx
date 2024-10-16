"use client"

import React from "react"
import Highcharts from "highcharts"
import HighchartsReact from "highcharts-react-official"
import HighchartsMore from "highcharts/highcharts-more"
import noData from "highcharts/modules/no-data-to-display"

import { defaultChartOptions } from "../../../constants/charts"
import { formatPercentage } from "../../../utils/format"

if (typeof Highcharts === "object") {
  HighchartsMore(Highcharts)
  noData(Highcharts)
}

const PolarChart = ({ data }: { data: { value: number; label: string }[] }) => {
  const options: Highcharts.Options = {
    ...defaultChartOptions,
    chart: {
      ...defaultChartOptions.chart,
      polar: true,
      margin: [30, 30, 0, 30],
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
                     ${formatPercentage(this.y)}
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
        color: "#C4FFAF",
        lineWidth: 1,
        fillColor: "rgba(196, 255, 175, 0.1)",
      },
    ],
  }

  return <HighchartsReact options={options} highcharts={Highcharts} />
}

export default PolarChart
