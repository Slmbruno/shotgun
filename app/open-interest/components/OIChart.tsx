"use client"

import React from "react"
import Highcharts from "highcharts"
import HighchartsReact from "highcharts-react-official"
import noData from "highcharts/modules/no-data-to-display"

import { defaultChartOptions } from "../../../constants/charts"
import { ProtocolKeys, PROTOCOLS } from "../../../constants/protocols"
import { useCurrencyFormatter } from "../../../hooks"
import { SeriesMap } from "../../../utils/timeSeries"

if (typeof Highcharts === "object") {
  noData(Highcharts)
}

export const COLORS = [
  "#FAA0A0",
  "#FBACF7",
  "#D09DF8",
  "#B7ACFB",
  "#ACD0FB",
  "#82F4A9",
  "#DDFBAB",
  "#F9DA89",
  "#F9A489",
  "#E56060",
  "#EE8276",
  "#F281E3",
  "#D18CF4",
  "#AC96F6",
  "#8DB1F0",
  "#60E299",
  "#B6ED7C",
  "#E1C859",
  "#E99267",
  "#D66558",
]

const yAxisOptions = {
  min: 0,
  allowDecimals: false,
  title: { text: "" },
  gridLineColor: "#2D3247",
  labels: { style: { color: "#A9B0D1" } },
}

type Props = {
  data: {
    series: SeriesMap
    name: ProtocolKeys | undefined
  }[]
  cummulativeData: SeriesMap
}

const OIChart = ({ data }: Props) => {
  const { formatCurrency } = useCurrencyFormatter()

  const options: Highcharts.Options = {
    ...defaultChartOptions,
    chart: {
      ...defaultChartOptions.chart,
      type: "column",
    },
    legend: {
      ...defaultChartOptions.legend,
      enabled: true,
      useHTML: true,
      symbolHeight: 0,
      symbolWidth: 0,
      padding: 10,
      itemStyle: {
        ...defaultChartOptions.legend?.itemStyle,
        padding: "8px",
      },
      labelFormatter: function () {
        const protocolInfo = PROTOCOLS[this.name as ProtocolKeys]

        return `  <div style="display: flex; justify-content: center; align-items: center; gap: 8px;">
                    <img src="${protocolInfo.image}" style="width:12px; height:12px; border-radius: 9999px; vertical-align: middle;" alt="${this.name}"/>
                    <p style="margin: 0px;">${protocolInfo.name}</p>
                  </div>`
      },
    },
    xAxis: {
      type: "datetime",
      crosshair: true,
      labels: { style: { color: "#A9B0D1" } },
      dateTimeLabelFormats: { day: "%d %b" },
    },
    yAxis: [{ ...yAxisOptions }, { ...yAxisOptions, opposite: true }],
    series: [
      ...data.map((entry, index) => ({
        type: "column" as const,
        color: COLORS[index % COLORS.length],
        stack: 0,
        marker: { enabled: false },
        data: entry.series,
        name: entry.name,
        originalColor: COLORS[index % COLORS.length],
      })),
      // {
      //   type: 'line' as const,
      //   name: 'Cumulative',
      //   data: cummulativeData,
      //   color: '#ADD8E6',
      //   marker: { enabled: false },
      // },
    ],
    plotOptions: {
      column: {
        stacking: "normal",
        borderRadius: 0,
        borderWidth: 0,
      },
    },
    tooltip: {
      ...defaultChartOptions.tooltip,
      formatter: function (this: Highcharts.TooltipFormatterContextObject) {
        if (!this.points) return ""

        let s = ` <p style="color: #606B83; margin-bottom: 4px;">
                    ${Highcharts.dateFormat("%d %b %I:%M %p", Number(this.points[0].x))}
                  </p>`

        this.points.forEach((point) => {
          const protocolInfo = PROTOCOLS[point.series.name as ProtocolKeys]

          s += `
            <div style="display: flex; justify-content: space-between; align-items: center; gap: 24px;">
                <div style="display: flex; align-items: center; gap: 4px;">
                    <img src="${protocolInfo.image}" style="width:12px; height:12px; border-radius: 9999px; vertical-align: middle;" alt="${point.series.name}_image"/>
                    <p>${protocolInfo.name}</p>
                </div>

                <p>${formatCurrency(Number(point.y), { abbreviate: true })}</p>
            </div>`
        })

        return s
      },
    },
  }

  return <HighchartsReact options={options} highcharts={Highcharts} />
}

export default OIChart
