import React from "react"
import Highcharts from "highcharts"
import HighchartsReact from "highcharts-react-official"
import variablePie from "highcharts/modules/variable-pie"

import { useCurrencyFormatter } from "@shotgun/hooks"

import Loader from "~/components/Loader"
import NoDataOverlay from "~/components/NoDataOverlay"
import { Image, Skeleton } from "~/components/ui"
import CopyButton from "~/components/ui/CopyButton"

import { cn } from "@shotgun/utils"
import { formatPercentage } from "@shotgun/utils/format"

import { defaultChartOptions } from "~/constants/charts"

// Initialize the variable pie module
if (typeof Highcharts === "object") {
  variablePie(Highcharts)
}

const COLORS = [
  "var(--chartprimary-1)",
  "var(--chartprimary-2)",
  "var(--chartprimary-3)",
  "var(--chartprimary-4)",
  "var(--chartprimary-5)",
  "var(--chartprimary-6)",
]

type AssetIndicatorProps = {
  label?: string
  color?: string
  image?: string
  percentage?: string
  address?: string
  amount?: number
}

const AssetIndicator = ({ label, percentage, address, amount, image }: AssetIndicatorProps) => {
  const { formatCurrency } = useCurrencyFormatter()

  return (
    <div className="flex w-full items-center justify-between gap-1 text-end text-xs whitespace-nowrap">
      <div className="flex flex-1 items-center gap-1.5 truncate">
        <Image
          src={image}
          alt=""
          width={12}
          height={12}
          className="rounded-full border"
          // style={{ borderColor: color ?? "var(--muted)" }}
        />

        <span className={cn("text-foreground-tertiary truncate")}>{label ?? "N / A"}</span>

        {address && <CopyButton text={address} size={12} />}
      </div>

      <div className="grid flex-1 grid-cols-2 items-center gap-1">
        <p className="text-foreground-tertiary lg:hidden xl:block">
          {formatCurrency(Number(amount), { decimals: 2, abbreviate: true })}
        </p>

        <p className={cn("text-foreground-secondary border-l pl-1")}>{percentage ?? "N / A"}</p>
      </div>
    </div>
  )
}

interface Props {
  data: (Highcharts.PointOptionsObject & { address?: string; image?: string })[]
  totalValue: number
  isLoading: boolean
}

const PieChart = ({ data, totalValue, isLoading }: Props) => {
  const { formatCurrency } = useCurrencyFormatter()

  const options: Highcharts.Options = {
    ...defaultChartOptions,
    tooltip: {
      ...defaultChartOptions.tooltip,
      enabled: true,
      formatter: function (this) {
        const point = this.point as unknown as Highcharts.PointOptionsObject & { label: string }

        const color = typeof point.color === "string" ? point.color : "var(--muted)"
        const value = formatCurrency(point.y ?? 0, { abbreviate: true })
        const label = point.label

        return `<div style="display: flex; align-items: center;">
          <div style="width: 8px; height: 8px; border-radius: 2px; background-color: ${color}; margin-right: 8px;"></div>
          <div  style="display: flex; align-items: center; gap: 4px;">
            <div style="font-weight: 400; color: var(--foreground-tertiary);">${label}</div>
            <div style="font-weight: 400;">${value}</div>
          </div>
        </div>`
      },
    },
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
        borderWidth: 2,
        borderColor: "var(--background)",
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
    <div className="w-full">
      <div className="flex w-full justify-end">
        <p className="text-foreground-tertiary w-[40%] text-center text-xs font-medium sm:w-1/2">
          Token Allocation
        </p>
      </div>

      <div className="relative flex flex-1 gap-3">
        <div className="my-auto grid h-fit flex-[0.6] grid-cols-1 justify-center gap-x-3 gap-y-2 lg:flex-1">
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
                address={asset.address}
                image={asset.image}
                percentage={formatPercentage(
                  Number(asset.y) !== 0 ? (Number(asset.y) / totalValue) * 100 : 0
                )}
                amount={Number(asset.y)}
              />
            ))
          )}
        </div>

        <div className="relative my-auto grid size-32 flex-[0.4] sm:flex-1">
          {isLoading ? (
            <Loader contained />
          ) : (
            <HighchartsReact highcharts={Highcharts} options={options} />
          )}
        </div>
      </div>
    </div>
  )
}

export default React.memo(PieChart)
