import React, { useMemo, useRef } from "react"
import Highcharts from "highcharts"
import HighchartsReact, { HighchartsReactRefObject } from "highcharts-react-official"
import noData from "highcharts/modules/no-data-to-display"
import { parseAsStringEnum, useQueryState } from "nuqs"

import { useCurrencyFormatter, useSeriesMinMax, useTokenPriceTimeSeriesQuery } from "@shotgun/hooks"
import { useOITimeSeriesQueries } from "@shotgun/hooks/open-interest"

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
import { mapSeriesData } from "@shotgun/utils/timeSeries"

import { perpsApiBaseUrl } from "~/constants"
import { defaultChartOptions } from "../../../constants/charts"

if (typeof Highcharts === "object") {
  noData(Highcharts)
}

export const COLORS = [
  "#ACDF94",
  "#9596D1",
  "#D9C467",
  "#C56195",
  "#CA8672",
  "#BA5051",
  //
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
  gridLineColor: "#FAFAFA0A",
  labels: { style: { color: "#B2B5B3" } },
}

type Props = {
  protocols: ProtocolKeys[]
  token: string
}

const OIChart = ({ protocols, token }: Props) => {
  const chartComponentRef = useRef<HighchartsReactRefObject>(null)

  const [tier, setTier] = useQueryState(
    "tier",
    parseAsStringEnum(Object.values(Tier)).withDefault(Tier.MONTH)
  )
  const { formatCurrency } = useCurrencyFormatter()

  const oiTimeSeriesQuery = useOITimeSeriesQueries(perpsApiBaseUrl, { protocols, token, tier })
  const tokenPriceTimeSeriesQuery = useTokenPriceTimeSeriesQuery(perpsApiBaseUrl, { token, tier })

  const tokenPriceSeries = useMemo(() => {
    return {
      data: mapSeriesData(tokenPriceTimeSeriesQuery.data?.timeseries ?? {}),
      name: token + " Price",
    }
  }, [tokenPriceTimeSeriesQuery, token])

  const data = useMemo(() => {
    const filteredData = oiTimeSeriesQuery.data.filter(
      (entry) => Object.keys(entry?.data.data?.timeseries ?? {}).length > 0
    )

    return filteredData.map((entry) => ({
      series: mapSeriesData(entry?.data.data?.timeseries ?? {}),
      name: entry?.data.protocol,
    }))
  }, [oiTimeSeriesQuery.data])

  const { maxValue, minValue } = useSeriesMinMax([tokenPriceSeries])

  const options: Highcharts.Options = useMemo(
    () => ({
      ...defaultChartOptions,
      chart: { ...defaultChartOptions.chart, type: "column" },
      legend: {
        ...defaultChartOptions.legend,
        enabled: true,
        useHTML: true,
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
        labels: { style: { color: "#B2B5B3" } },
        dateTimeLabelFormats: { day: "%d %b" },
      },
      yAxis: [
        { ...yAxisOptions },
        { ...yAxisOptions, opposite: true, min: minValue, max: maxValue },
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
          color: "#9AFF1C",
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
    }),
    [data, formatCurrency, maxValue, minValue, tokenPriceSeries]
  )

  return (
    <div className="flex-1 rounded-2xl border-white/[0.03] bg-white/[0.02] p-4 lg:border">
      <div className="mb-4 flex items-center justify-between lg:mb-6">
        <h2 className="lg:text-base">Exchange Futures Open Interest (USD)</h2>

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

      <div className="grid h-80">
        {oiTimeSeriesQuery.isLoading || tokenPriceTimeSeriesQuery.isLoading ? (
          <Loader contained />
        ) : (
          <HighchartsReact ref={chartComponentRef} options={options} highcharts={Highcharts} />
        )}
      </div>
    </div>
  )
}

export default OIChart
