"use client"

import React from "react"
import Highcharts from "highcharts"
import HighchartsReact from "highcharts-react-official"
import noData from "highcharts/modules/no-data-to-display"

import { useCurrencyFormatter } from "../../../hooks"
import useSeriesMinMax from "~/hooks/useSeriesMinMax"

import { PROTOCOLS } from "@shotgun/constants/protocols"
import { ProtocolKeys } from "@shotgun/types/protocols"
import { SeriesMap } from "@shotgun/utils/timeSeries"

import { defaultChartOptions } from "../../../constants/charts"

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
    data: SeriesMap
    name: string
  }
}

const OIChart = ({ data, tokenPriceSeries }: Props) => {
  const { formatCurrency } = useCurrencyFormatter()

  const { maxValue, minValue } = useSeriesMinMax([tokenPriceSeries])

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
        ...tokenPriceSeries,
        type: "line" as const,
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

        let content = ""
        let cummulativeValue = 0

        const header = `
                <p style="color: #606B83; margin-bottom: 4px;">
                  ${Highcharts.dateFormat("%d %b %I:%M %p", Number(this.points[0]?.x))}
                </p>`

        this.points.forEach((point, index) => {
          const protocolInfo = PROTOCOLS[point.series.name as ProtocolKeys]

          let name = point.series.name
          let color = point.series.color

          if (!point.series.name.includes("Price")) {
            name = protocolInfo.name
            // eslint-disable-next-line @typescript-eslint/no-unused-vars
            color = COLORS[index % COLORS.length]
          }

          cummulativeValue += Number(point.y)

          content += `
            <div style="display: flex; justify-content: space-between; align-items: center; gap: 24px;">
            
                <div style="display: flex; align-items: center; gap: 4px;">
                    <span style="display: inline-block; width: 8px; height: 8px; border-radius: 9999px; background-color: ${
                      // eslint-disable-next-line @typescript-eslint/no-base-to-string, @typescript-eslint/restrict-template-expressions
                      point.color
                    };"></span>
                    <p>${name}</p>
                </div>

                <p>${formatCurrency(Number(point.y), { abbreviate: true })}</p>
            </div>`
        })

        const footer = `
              <div style="margin-top: 4px; display: flex; justify-content: space-between; align-items: center; gap: 24px;">
                <p>Total</p>
                <p>${formatCurrency(cummulativeValue, { abbreviate: true })}</p>
               </div>`

        return header + content + footer
      },
    },
  }

  return <HighchartsReact options={options} highcharts={Highcharts} />
}

export default OIChart
