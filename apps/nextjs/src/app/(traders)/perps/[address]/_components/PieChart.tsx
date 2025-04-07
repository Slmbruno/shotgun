import React from "react"
import Highcharts from "highcharts"
import HighchartsReact from "highcharts-react-official"
import variablePie from "highcharts/modules/variable-pie"

import { useCurrencyFormatter } from "@shotgun/hooks"

import Loader from "~/components/Loader"
import NoDataOverlay from "~/components/NoDataOverlay"
import { Skeleton } from "~/components/ui"

import { cn } from "@shotgun/utils"
import { formatPercentage } from "@shotgun/utils/format"

import { defaultChartOptions } from "~/constants/charts"

// Initialize the variable pie module
if (typeof Highcharts === "object") {
  variablePie(Highcharts)
}

const COLORS = ["#31468B", "#ACD0FB", "#384B89", "#8398DC", "#5E79D0", "#7392F6"]

type AssetIndicatorProps = {
  label?: string
  color?: string
  percentage?: string
}

const AssetIndicator = ({ label, percentage, color }: AssetIndicatorProps) => (
  <div className="flex w-full items-center justify-between gap-2 whitespace-nowrap text-xs">
    <div className="flex items-center truncate">
      <div
        className="h-0.5 w-2 shrink-0 rounded-full"
        style={{ backgroundColor: color ?? "#606B83" }}
      />
      <span className={cn("ml-2 text-muted-foreground")}>{label ?? "N / A"}</span>
    </div>

    <p className={cn("text-left text-muted-foreground")}>{percentage ?? "N / A"}</p>
  </div>
)

interface Props {
  data: Highcharts.PointOptionsObject[]
  totalValue: number
  isLoading: boolean
}

const PieChart = ({ data, totalValue, isLoading }: Props) => {
  const { formatCurrency } = useCurrencyFormatter()

  const options: Highcharts.Options = {
    title: { text: "" },
    subtitle: { text: "" },
    legend: { enabled: false },
    credits: { enabled: false },
    tooltip: {
      ...defaultChartOptions.tooltip,
      enabled: true,
      formatter: function (this) {
        const point = this.point as unknown as Highcharts.PointOptionsObject & { label: string }

        const color = typeof point.color === "string" ? point.color : "#606B83"
        const value = formatCurrency(point.y ?? 0, { abbreviate: true })
        const label = point.label

        return `<div style="display: flex; align-items: center;">
          <div style="width: 8px; height: 8px; border-radius: 2px; background-color: ${color}; margin-right: 8px;"></div>
          <div  style="display: flex; align-items: center; gap: 4px;">
            <div style="font-weight: 400; color: #B2BAC7;">${label}</div>
            <div style="font-weight: 400;">${value}</div>
          </div>
        </div>`
      },
    },
    exporting: { enabled: false },
    accessibility: { enabled: true },
    chart: {
      type: "pie",
      backgroundColor: "transparent",
      plotShadow: false,
      marginTop: 0,
      marginBottom: 0,
      marginLeft: 0,
      marginRight: 0,
    },
    series: [
      {
        type: "pie",
        data: data.length === 0 ? [{ label: "", x: 0, y: 1 }] : data,
        innerSize: "80%",
        borderColor: "#1B1F30",
        borderRadius: 0,
        colors: COLORS,
        dataLabels: { enabled: false },
      },
    ],
  }

  if (data.length === 0 && !isLoading) {
    return <NoDataOverlay />
  }

  return (
    <div className="relative flex flex-1 gap-3">
      <div className="relative my-auto grid size-20">
        {isLoading ? (
          <Loader contained />
        ) : (
          <HighchartsReact highcharts={Highcharts} options={options} />
        )}
      </div>

      <div className="my-auto grid h-fit w-full flex-[2] grid-cols-2 justify-center gap-x-3 gap-y-2">
        {isLoading ? (
          Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="flex h-4 w-full" />
          ))
        ) : data.length === 0 ? (
          <>
            {Array(6 - data.length)
              .fill({})
              .map((_, index) => (
                <AssetIndicator key={index} />
              ))}
          </>
        ) : (
          data.map((asset, index) => (
            <AssetIndicator
              key={index}
              label={asset.label}
              color={COLORS[index]}
              percentage={formatPercentage(
                Number(asset.y) !== 0 ? (Number(asset.y) / totalValue) * 100 : 0,
                {
                  precision: 2,
                }
              )}
            />
          ))
        )}
      </div>
    </div>
  )
}

export default React.memo(PieChart)
