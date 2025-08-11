"use client"

import React, { useMemo } from "react"
import Highcharts from "highcharts"
import HighchartsReact from "highcharts-react-official"
import noData from "highcharts/modules/no-data-to-display"
import { parseAsStringEnum, useQueryState } from "nuqs"

import { useCurrencyFormatter, useSeriesMinMax, useTokenPriceTimeSeriesQuery } from "@shotgun/hooks"
import { useFRTimeSeriesByProtocolQuery } from "@shotgun/hooks/funding-rate"

import { Card, CardContent } from "~/components/Card"
import Loader from "~/components/Loader"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/Select"

import { PERPS_PROTOCOLS } from "@shotgun/constants/protocols"
import { Tier, tierLabelMap } from "@shotgun/types"
import { PerpsProtocolKeys } from "@shotgun/types/protocols"
import { formatPercentage } from "@shotgun/utils/format"
import { mapSeriesData } from "@shotgun/utils/timeSeries"

import { perpsApiBaseUrl } from "~/constants"
import { defaultChartOptions } from "~/constants/charts"

if (typeof Highcharts === "object") {
  noData(Highcharts)
}

const Y_AXIS_OPTIONS = {
  ...(defaultChartOptions.yAxis as Highcharts.XAxisOptions),
  allowDecimals: true,
}

type Props = {
  token: string
  protocols: PerpsProtocolKeys[]
}

const FundingRateChart = ({ token, protocols }: Props) => {
  const [tier, setTier] = useQueryState(
    "tier",
    parseAsStringEnum(Object.values(Tier)).withDefault(Tier.MONTH)
  )

  const { formatCurrency } = useCurrencyFormatter()

  const tokenPriceTimeSeriesQuery = useTokenPriceTimeSeriesQuery(perpsApiBaseUrl, { token, tier })
  const frTimeSeriesQuery = useFRTimeSeriesByProtocolQuery(perpsApiBaseUrl, {
    tier,
    token,
    protocols,
  })

  const data = useMemo(
    () =>
      frTimeSeriesQuery.data.map((entry) => ({
        name: entry.name,
        series: mapSeriesData(entry.data?.timeseries ?? {}),
      })),
    [frTimeSeriesQuery.data]
  )

  const tokenPriceSeries = useMemo(() => {
    return {
      name: token + " Price",
      data: mapSeriesData(tokenPriceTimeSeriesQuery.data?.timeseries ?? {}),
    }
  }, [tokenPriceTimeSeriesQuery, token])

  const { maxValue, minValue } = useSeriesMinMax([tokenPriceSeries])

  const options: Highcharts.Options = {
    ...defaultChartOptions,
    xAxis: {
      ...defaultChartOptions.xAxis,
      crosshair: true,
      type: "datetime",
      dateTimeLabelFormats: { day: "%d %b" },
    },
    yAxis: [
      { ...Y_AXIS_OPTIONS, labels: { ...Y_AXIS_OPTIONS.labels, format: "{value}%" } },
      {
        ...Y_AXIS_OPTIONS,
        opposite: true,
        min: minValue,
        max: maxValue,
        labels: { ...Y_AXIS_OPTIONS.labels, formatter: (context) => formatCurrency(context.value) },
      },
    ],
    legend: {
      ...defaultChartOptions.legend,
      enabled: true,
      useHTML: true,
      symbolHeight: 0,
      symbolWidth: 0,
      labelFormatter: function () {
        if (this.name.includes("Price")) return this.name

        const protocolInfo = PERPS_PROTOCOLS[this.name as PerpsProtocolKeys]

        return `  <div style="display: flex; justify-content: center; align-items: center; gap: 8px;">
                      <img src="${protocolInfo.image}" style="width:12px; height:12px; border-radius: 9999px; vertical-align: middle;" alt="${this.name}"/>
                      <p style="margin: 0px; color: var(--foreground-tertiary);">${protocolInfo.name}</p>
                    </div>`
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
            color: "var(--destructive-foreground)",
            borderColor: "var(--destructive-foreground)",
          },
          { color: "var(--positive-foreground)", borderColor: "var(--positive-foreground)" },
        ],
      })),
      {
        ...tokenPriceSeries,
        type: "line" as const,
        color: "var(--chart-1)",
        marker: { enabled: false },
        yAxis: 1,
        lineWidth: 1,
      },
    ],
    plotOptions: {
      column: { stacking: "normal", borderWidth: 0, borderRadius: 0 },
    },
    tooltip: {
      ...defaultChartOptions.tooltip,
      formatter: function (this: Highcharts.TooltipFormatterContextObject) {
        if (!this.points) return ""

        let s = ` <p style="color: var(--foreground-tertiary); margin-bottom: 4px;">
                    ${Highcharts.dateFormat("%d %b %I:%M %p", Number(this.points[0]?.x))}
                  </p>`

        this.points.forEach((point) => {
          const protocolInfo = PERPS_PROTOCOLS[point.series.name as PerpsProtocolKeys]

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

                <p>${isToken ? formatCurrency(Number(point.y)) : formatPercentage(Number(point.y), { decimals: 2 })}</p>
            </div>`
        })

        return s
      },
    },
  }

  return (
    <Card className="flex lg:flex-[0.75]">
      <CardContent className="flex-1">
        <div className="mb-4 flex items-center justify-between lg:mb-6">
          <h2 className="text-base">Funding Rate History</h2>

          <Select defaultValue={tier} onValueChange={(val) => setTier(val as Tier)}>
            <SelectTrigger className="lg:w-[100px]">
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

        <div className="grid h-full">
          {frTimeSeriesQuery.isLoading ? (
            <Loader contained />
          ) : (
            <HighchartsReact options={options} highcharts={Highcharts} />
          )}
        </div>
      </CardContent>
    </Card>
  )
}

export default FundingRateChart
