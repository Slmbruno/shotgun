"use client"

import React, { useMemo } from "react"
import Highcharts from "highcharts"
import HighchartsReact from "highcharts-react-official"
import noData from "highcharts/modules/no-data-to-display"
import { parseAsStringEnum, useQueryState } from "nuqs"

import { useTokenPriceTimeSeriesQuery } from "@shotgun/hooks"
import { useFRTimeSeriesByProtocolQuery } from "@shotgun/hooks/funding-rate"
import { useCurrencyFormatter } from "~/hooks"
import useSeriesMinMax from "~/hooks/useSeriesMinMax"

import Loader from "~/components/Loader"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/Select"

import { PROTOCOLS } from "@shotgun/constants/protocols"
import { Tier, tierLabelMap } from "@shotgun/types"
import { ProtocolKeys } from "@shotgun/types/protocols"
import { formatPercentage } from "@shotgun/utils/format"
import { mapSeriesData } from "@shotgun/utils/timeSeries"

import { apiBaseUrl } from "~/constants"
import { defaultChartOptions } from "../../../constants/charts"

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
  token: string
  protocols: ProtocolKeys[]
}

const FundingRateChart = ({ token, protocols }: Props) => {
  const [tier, setTier] = useQueryState(
    "tier",
    parseAsStringEnum(Object.values(Tier)).withDefault(Tier.MONTH)
  )

  const tokenPriceTimeSeriesQuery = useTokenPriceTimeSeriesQuery(apiBaseUrl, { token, tier })

  const frTimeSeriesQuery = useFRTimeSeriesByProtocolQuery(apiBaseUrl, { tier, token, protocols })

  const data = useMemo(() => {
    const filteredData = frTimeSeriesQuery.data.filter(
      (entry) => Object.keys(entry.data?.timeseries ?? {}).length > 0
    )

    return filteredData.map((entry) => ({
      name: entry.name,
      series: mapSeriesData(entry.data?.timeseries ?? {}),
    }))
  }, [frTimeSeriesQuery.data])

  const tokenPriceSeries = useMemo(() => {
    return {
      data: mapSeriesData(tokenPriceTimeSeriesQuery.data?.timeseries ?? {}),
      name: token + " Price",
    }
  }, [tokenPriceTimeSeriesQuery, token])

  const { formatCurrency } = useCurrencyFormatter()

  const { maxValue, minValue } = useSeriesMinMax([tokenPriceSeries])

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
        ...tokenPriceSeries,
        type: "line" as const,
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
                    ${Highcharts.dateFormat("%d %b %I:%M %p", Number(this.points[0]?.x))}
                  </p>`

        this.points.forEach((point) => {
          const protocolInfo = PROTOCOLS[point.series.name as ProtocolKeys]

          const isToken = point.series.name.includes("Price")

          const name = point.series.name

          s += `
            <div style="display: flex; justify-content: space-between; align-items: center; gap: 24px;">
                <div style="display: flex; align-items: center; gap: 4px;">
                    ${
                      isToken
                        ? `
                            
                            <span style="display: inline-block; width: 12px; height: 12px; border-radius: 9999px; background-color: ${
                              // eslint-disable-next-line @typescript-eslint/no-base-to-string, @typescript-eslint/restrict-template-expressions
                              point.color
                            };"></span>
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

  return (
    <div className="flex h-full w-full flex-col gap-4 rounded-2xl border-border-background p-4 lg:w-[80%] lg:gap-6 lg:border">
      <div className="flex items-center justify-between">
        <h2 className="text-base">Funding Rate History</h2>
        <Select defaultValue={tier} onValueChange={(val) => setTier(val as Tier)}>
          <SelectTrigger className="lg:w-[150px]">
            <SelectValue placeholder="Sort By" />
          </SelectTrigger>
          <SelectContent>
            {Object.values(Tier).map((entry) => (
              <SelectItem key={entry} value={entry}>
                {tierLabelMap[entry]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid h-[360px]">
        {frTimeSeriesQuery.isLoading ? (
          <div className="grid place-content-center">
            <Loader />
          </div>
        ) : (
          <HighchartsReact options={options} highcharts={Highcharts} />
        )}
      </div>
    </div>
  )
}

export default FundingRateChart
