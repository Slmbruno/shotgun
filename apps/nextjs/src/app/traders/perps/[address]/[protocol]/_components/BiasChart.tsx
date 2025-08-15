import React, { useState } from "react"
import Highcharts from "highcharts"
import HighchartsReact from "highcharts-react-official"
import variablePie from "highcharts/modules/variable-pie"

import Loader from "~/components/Loader"

import { cn } from "@shotgun/utils"
import { formatPercentage } from "@shotgun/utils/format"

import { defaultChartOptions } from "~/constants/charts"

// Initialize the variable pie module
if (typeof Highcharts === "object") {
  variablePie(Highcharts)
}

/* pointer-events-none is important to preserve the chart interactivity */
const Overlay: React.FC<React.PropsWithChildren> = ({ children }) => (
  <div className="pointer-events-none absolute top-1/2 left-1/2 flex max-w-[110px] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center text-center">
    <div className="relative w-full">{children}</div>
  </div>
)

interface Props {
  data: Highcharts.PointOptionsObject[]
  totalValue: number
  isLoading: boolean
}

const BiasChart = ({ data, isLoading }: Props) => {
  const [currentItem, setCurrentItem] = useState<Highcharts.PointOptionsObject | null>(null)

  const highestValueItem =
    data.length > 0 ? data.reduce((max, item) => ((item.y || 0) > (max.y || 0) ? item : max)) : null

  const displayItem = currentItem || highestValueItem

  const options: Highcharts.Options = {
    ...defaultChartOptions,
    chart: {
      type: "pie",
      backgroundColor: "transparent",
      plotShadow: false,
      marginTop: 0,
      marginBottom: 0,
      marginLeft: 0,
      marginRight: 0,
    },
    tooltip: {
      enabled: false,
    },
    series: [
      {
        type: "pie",
        data: data.length === 0 ? [{ label: "", x: 0, y: 1 }] : data,
        innerSize: "88%",
        borderRadius: 0,
        borderWidth: 2,
        borderColor: "var(--card)",
        colors: ["var(--foreground-tertiary)", "var(--chart-foreground)"],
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

  return (
    <div className="relative grid size-full h-[220px] place-content-center">
      <div className="absolute-center size-full h-1/2 w-1/3 rounded-full bg-white/[0.08] blur-[50px]" />

      {isLoading ? (
        <Loader contained />
      ) : (
        <>
          <HighchartsReact highcharts={Highcharts} options={options} />

          {data.length === 0 ? (
            <Overlay>
              <p className="text-text-muted mb-1 font-semibold">N / A</p>
              <p className="text-text-muted text-xs">N / A</p>
            </Overlay>
          ) : (
            <>
              {displayItem?.y && (
                <Overlay>
                  <p
                    className={cn(
                      "mb-1 text-xs font-semibold",
                      displayItem.label === "Long" ? "text-positive" : "text-destructive"
                    )}
                  >
                    {displayItem.label}
                  </p>
                  <p className="text-text-secondary text-lg font-medium">
                    {formatPercentage(displayItem.x, { decimals: 2 })}
                  </p>
                </Overlay>
              )}
            </>
          )}
        </>
      )}
    </div>
  )
}

export default React.memo(BiasChart)
