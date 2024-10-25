"use client"

import React, { useMemo } from "react"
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
  tokenPriceSeries: {
    series: SeriesMap
    name: string
  }
}

const OIChart = ({ data, tokenPriceSeries }: Props) => {
  const { formatCurrency } = useCurrencyFormatter()

  const { maxValue, minValue } = useMemo(() => {
    let maxValue = 0
    let minValue = Number.MAX_VALUE

    if (tokenPriceSeries.series.length === 0) return { maxValue, minValue }

    const datapoints = tokenPriceSeries.series

    let initialValue = datapoints[0].y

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

    return { maxValue, minValue }
  }, [tokenPriceSeries])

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
      // symbolHeight: 0,
      // symbolWidth: 0,
      // padding: 10,
      itemStyle: {
        ...defaultChartOptions.legend?.itemStyle,
        // padding: "8px",
      },
      // labelFormatter: function () {
      //   const protocolInfo = PROTOCOLS[this.name as ProtocolKeys]

      //   return `  <div style="display: flex; justify-content: center; align-items: center; gap: 8px;">
      //               <img src="${protocolInfo.image}" style="width:12px; height:12px; border-radius: 9999px; vertical-align: middle;" alt="${this.name}"/>
      //               <p style="margin: 0px;">${protocolInfo.name}</p>
      //             </div>`
      // },
    },
    xAxis: {
      type: "datetime",
      crosshair: true,
      labels: { style: { color: "#A9B0D1" } },
      dateTimeLabelFormats: { day: "%d %b" },
    },
    yAxis: [
      { ...yAxisOptions },
      {
        ...yAxisOptions,
        opposite: true,
        min: minValue,
        max: maxValue,
      },
    ],
    series: [
      ...data.map((entry, index) => ({
        type: "column" as const,
        color: COLORS[index % COLORS.length],
        stack: 0,
        marker: { enabled: false },
        data: entry.series,
        name: entry.name,
        yAxis: 0,
      })),
      {
        type: "line" as const,
        name: tokenPriceSeries.name,
        data: tokenPriceSeries.series,
        color: "#C4FFAF",
        marker: { enabled: false },
        yAxis: 1,
        lineWidth: 1,
      },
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

        this.points.forEach((point, index) => {
          const protocolInfo = PROTOCOLS[point.series.name as ProtocolKeys]

          let name = point.series.name
          let color = point.series.color

          if (!point.series.name.includes("Price")) {
            name = protocolInfo.name
            color = COLORS[index % COLORS.length]
          }

          s += `
            <div style="display: flex; justify-content: space-between; align-items: center; gap: 24px;">
            
            <div style="display: flex; align-items: center; gap: 4px;">
                    <span style="display: inline-block; width: 8px; height: 8px; border-radius: 9999px; background-color: ${color};"></span>
                    <p>${name}</p>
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
