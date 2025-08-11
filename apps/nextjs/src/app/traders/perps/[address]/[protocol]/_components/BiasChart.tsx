import React, { useState } from "react"
import Highcharts from "highcharts"
import HighchartsReact from "highcharts-react-official"
import variablePie from "highcharts/modules/variable-pie"

import Loader from "~/components/Loader"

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
  isLong: boolean
}

const BiasChart = ({ data, isLoading, isLong }: Props) => {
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
        borderColor: "#1B1F30",
        colors: isLong
          ? ["var(--positive-foreground)", "var(--foreground-tertiary)"]
          : ["var(--foreground-tertiary)", "var(--destructive-foreground)"],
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
                  <p className="mb-1 font-semibold">
                    {formatPercentage(displayItem.x, { decimals: 0 })}
                  </p>
                  <p className="text-text-secondary text-lg font-medium">{displayItem.label}</p>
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
