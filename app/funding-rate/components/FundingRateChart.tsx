"use client"

import React, { useMemo } from "react"
import Highcharts from "highcharts"
import HighchartsReact from "highcharts-react-official"
import noData from "highcharts/modules/no-data-to-display"

import { useCurrencyFormatter } from "~/hooks"
import { defaultChartOptions } from "../../../constants/charts"
import { ProtocolKeys, PROTOCOLS } from "../../../constants/protocols"
import { formatPercentage } from "../../../utils/format"
import { SeriesMap } from "../../../utils/timeSeries"

if (typeof Highcharts === "object") {
  noData(Highcharts)
}

const yAxisOptions = {
  allowDecimals: true,
  title: { text: "" },
  gridLineColor: "#2D3247",
  labels: { style: { color: "#A9B0D1" } },
}

type Props = {
  data: {
    series: SeriesMap
    name: ProtocolKeys | string | undefined
  }[]
  tokenPriceSeries: {
    series: SeriesMap
    name: string
  }
}

const FundingRateChart = ({ data, tokenPriceSeries }: Props) => {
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
    xAxis: {
      crosshair: true,
      type: "datetime",
      lineColor: "#A9B0D1",
      labels: { style: { color: "#A9B0D1" } },
      dateTimeLabelFormats: { day: "%d %b" },
    },
    yAxis: [
      { ...yAxisOptions, labels: { ...yAxisOptions.labels, format: "{value}%" } },
      {
        ...yAxisOptions,
        opposite: true,
        min: minValue,
        max: maxValue,
      },
    ],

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
        // if (!Object.keys(PROTOCOLS).includes(this.name)) {
        return `  <div style="display: flex; justify-content: center; align-items: center; gap: 8px;">
                      <p style="margin: 0px;">${this.name}</p>
                    </div>`
        // }

        // const protocolInfo = PROTOCOLS[this.name as ProtocolKeys]

        // return `  <div style="display: flex; justify-content: center; align-items: center; gap: 8px;">
        //             <img src="${protocolInfo.image}" style="width:12px; height:12px; border-radius: 9999px; vertical-align: middle;" alt="${this.name}"/>
        //             <p style="margin: 0px;">${protocolInfo.name}</p>
        //           </div>`
      },
    },
    series: [
      ...data.map((entry) => ({
        stack: 0,
        type: "column" as const,
        marker: { enabled: false },
        data: entry.series,
        name: entry.name,
        zones: [
          {
            value: 0,
            color: "#E57070",
            borderColor: "#E57070",
          },
          {
            color: "#99B78E",
            borderColor: "#99B78E",
          },
        ],
      })),
      {
        type: "line" as const,
        name: tokenPriceSeries.name,
        data: tokenPriceSeries.series,
        color: "#C2BEF7",
        marker: { enabled: false },
        yAxis: 1,

        lineWidth: 1,
      },
    ],
    plotOptions: {
      column: {
        stacking: "normal",
        borderWidth: 0,
        borderRadius: 0,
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

          const isToken = point.series.name.includes("Price")

          const name = point.series.name

          // if (!isToken) {
          //   console.log(point.series.name)
          //   console.log(protocolInfo)
          //   name = protocolInfo.name
          // }

          s += `
            <div style="display: flex; justify-content: space-between; align-items: center; gap: 24px;">
                <div style="display: flex; align-items: center; gap: 4px;">
                    ${
                      isToken
                        ? `
                            <span style="display: inline-block; width: 12px; height: 12px; border-radius: 9999px; background-color: ${point.color};"></span>
                          `
                        : `
                            <img src="${protocolInfo.image}" style="width:12px; height:12px; border-radius: 9999px; vertical-align: middle;" alt="${point.series.name}_image"/>
                          `
                    }
                    <p>${name}</p>
                </div>

                <p>${isToken ? formatCurrency(Number(point.y)) : formatPercentage(Number(point.y), { decimals: 4 })}</p>
            </div>`
        })

        return s
      },
    },
  }

  return <HighchartsReact options={options} highcharts={Highcharts} />
}

export default FundingRateChart
