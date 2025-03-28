import React, { useState } from "react"
import Highcharts from "highcharts"
import HighchartsReact from "highcharts-react-official"
import variablePie from "highcharts/modules/variable-pie"

import { useCurrencyFormatter } from "@shotgun/hooks"

import Loader from "~/components/Loader"
import NoDataOverlay from "~/components/NoDataOverlay"
import { Skeleton } from "~/components/ui"

import { cn } from "@shotgun/utils"
import { formatAmount, formatPercentage } from "@shotgun/utils/format"

// Initialize the variable pie module
if (typeof Highcharts === "object") {
  variablePie(Highcharts)
}

const COLORS = ["#ACD0FB", "#ABFBC6", "#DDFBAB", "#F9DA89", "#F9DA89", "#E57070"]

/* pointer-events-none is important to preserve the chart interactivity */
const Overlay: React.FC<React.PropsWithChildren> = ({ children }) => (
  <div className="pointer-events-none absolute left-1/2 top-1/2 flex max-w-[110px] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center text-center">
    <div className="relative w-full">{children}</div>
  </div>
)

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
      <span className={cn("ml-2 text-[#ABAEB9]")}>{label ?? "N / A"}</span>
    </div>

    <p className={cn("text-left font-bold", { "text-text[#ABAEB9]": !label })}>
      {percentage ?? "N / A"}
    </p>
  </div>
)

interface Props {
  data: Highcharts.PointOptionsObject[]
  totalValue: number
  isLoading: boolean
}

const PieChart = ({ data, totalValue, isLoading }: Props) => {
  const [currentItem, setCurrentItem] = useState<Highcharts.PointOptionsObject | null>(null)

  const { formatCurrency } = useCurrencyFormatter()

  const options: Highcharts.Options = {
    title: { text: "" },
    subtitle: { text: "" },
    legend: { enabled: false },
    credits: { enabled: false },
    tooltip: { enabled: false },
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
        innerSize: "85%",
        borderRadius: 4,
        borderColor: "#1B1F30",
        colors: COLORS,
        dataLabels: { enabled: false },
        point: {
          events: {
            mouseOver: function () {
              setCurrentItem(this)
            },
          },
        },
      },
    ],
  }

  if (data.length === 0 && !isLoading) {
    return <NoDataOverlay />
  }

  return (
    <div className="relative mt-4 flex flex-1 gap-3">
      <div className="relative my-auto grid size-[106px]">
        {isLoading ? (
          <Loader contained />
        ) : (
          <HighchartsReact highcharts={Highcharts} options={options} />
        )}

        {isLoading ? null : data.length === 0 ? (
          <Overlay>
            <p className="mb-1 font-semibold text-muted-foreground">N / A</p>
            <p className="text-xs text-muted-foreground">N / A</p>
          </Overlay>
        ) : (
          <>
            {currentItem?.y && (
              <Overlay>
                <p className="mb-1 font-semibold">
                  {formatCurrency(currentItem.y, { abbreviate: true })}
                </p>
                <p className="truncate text-xs text-text-secondary">
                  {`${formatAmount(currentItem.x, { abbreviate: true })} ${currentItem.label}`}
                </p>
              </Overlay>
            )}
          </>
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
