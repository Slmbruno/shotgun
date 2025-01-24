import React, { ForwardRefExoticComponent, RefAttributes, useMemo } from "react"
import { motion } from "framer-motion"
import Highcharts, { AnnotationsOptions } from "highcharts"
import HighchartsReact from "highcharts-react-official"
import AnnotationsFactory from "highcharts/modules/annotations"
import noData from "highcharts/modules/no-data-to-display"
import { LucideProps } from "lucide-react"

import { useCurrencyFormatter } from "~/hooks"
import useSeriesMinMax from "~/hooks/useSeriesMinMax"

import Loader from "~/components/Loader"

import { TimeSeriesEvent } from "@shotgun/types/timeSeries"
import { cn } from "@shotgun/utils"
import { formatPercentage } from "@shotgun/utils/format"
import { TimeSeriesMap, TimeSeriesPoint } from "@shotgun/utils/timeSeries"

import { defaultChartOptions, zoomingOptions } from "~/constants/charts"

if (typeof Highcharts === "object") {
  AnnotationsFactory(Highcharts)
  noData(Highcharts)
}

interface Props {
  data: TimeSeriesMap
  eventsData?: {
    x: string
    y: number
    stats: TimeSeriesEvent
  }[]
  isLoading: boolean
  axes?: boolean
  zoom?: boolean
  displayTooltip?: boolean
}

const SpotChart = ({
  data,
  eventsData,
  axes = true,
  isLoading,
  zoom = true,
  displayTooltip = true,
}: Props) => {
  const { formatCurrency } = useCurrencyFormatter()

  const { maxValue, minValue, defaultColor } = useSeriesMinMax(data)

  const { waitTimeInMinutes, hasEnoughData } = useMemo(() => {
    let hasEnoughData = true
    let waitTimeInMinutes = 0

    if (data.length === 0) {
      return { hasEnoughData, waitTimeInMinutes }
    }

    const datapoints = data[0]?.data ?? []

    if (datapoints.length < 3) {
      hasEnoughData = false

      // Calculate the wait time if the timeseries has less than 3 datapoints
      const remainingDataPoints = 3 - datapoints.length
      waitTimeInMinutes = remainingDataPoints * 5
    }

    return {
      hasEnoughData,
      waitTimeInMinutes,
    }
  }, [data])

  const annotations: AnnotationsOptions[] = [
    {
      draggable: "",
      labelOptions: {
        shape: "",
        backgroundColor: "transparent",
        borderColor: "transparent",
        verticalAlign: "bottom",
        allowOverlap: false,
        overflow: "justify",
        crop: true,
        style: {
          color: "#606B83",
          fontSize: "12px",
        },
        y: -20,
      },
      labels: Object.entries(eventsData ?? {}).map(([, entry]) => ({
        point: {
          xAxis: 0,
          yAxis: 0,
          x: Number(entry.x) * 1000,
          y: entry.y,
        },
        useHTML: true,
        // format: `
        //      <div style="display: flex; flex-direction: column; align-items: center; color: white; font-size: 12px; gap: 2px;">
        //           <p style="color: #606B83; font-size: 0.875rem;">${formatCurrency(entry.stats.event_data.size_delta)}</p>
        //           <div style="width: 16px; height: 16px">
        //             ${
        //               entry.stats.event_key === 'INCREASE'
        //                 ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke="#606B83" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        //                             <path d="M8 13V3M3 8l5-5 5 5"/>
        //                           </svg>`
        //                 : `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke="#606B83" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        //                             <path d="M8 3v10M3 8l5 5 5-5"/>
        //                           </svg>`
        //             }
        //           </div>
        //       </div>
        //     `,
        format: `
                <div style="position: relative; display: grid; place-content: center;">
                    <div style="position: absolute; border-radius: 4px; width: 20px; height: 20px; background-color: ${entry.stats.event_key === "INCREASE" ? "#51B8774D" : "#E152524D"}; transform: rotate(45deg); top: 50%; left: 50%; transform: translate(-50%, -50%) rotate(45deg);"></div>
                    <p style="color: white; font-size: 12px; zIndex: 1;">
                        ${entry.stats.event_key === "INCREASE" ? "B" : "S"}
                    </p>
                </div>
            `,
      })),
    },
  ]

  const yAxisOptions = {
    title: { text: "" },
    min: minValue,
    max: maxValue,
    gridLineWidth: 0,
    minRange: 5000, // Set minimum range to cover the full data span
    labels: { enabled: false },
  }

  function setLabels(
    label1: HTMLElement,
    label2: HTMLElement,
    point: Highcharts.Point & TimeSeriesPoint
  ) {
    const percentage = Number(point.value)

    label1.innerText = formatCurrency(Number(point.y), { precision: 2 })
    label2.innerText = "(" + formatPercentage(percentage) + ")"
    label2.className = cn(
      "rounded-full px-2 py-0.5 text-sm lg:text-xl",
      percentage > 0 ? "text-[#60CA8B]" : "text-[#E9595C]"
    )
    label1.className = cn("text-lg lg:text-3xl")
  }

  function getLabels() {
    const label1 = document.getElementById("label1")
    const label2 = document.getElementById("label2")

    return { label1, label2 }
  }

  const options: Highcharts.Options = {
    ...defaultChartOptions,
    annotations,
    chart: {
      ...defaultChartOptions.chart,
      type: "areaspline",
      marginTop: 16,
      marginLeft: 0,
      marginRight: 0,
      marginBottom: axes ? 20 : 0,
      zooming: { ...zoomingOptions, type: zoom ? "x" : undefined },
      events: {
        load: function () {
          // eslint-disable-next-line @typescript-eslint/no-this-alias
          const chart = this

          const { label1, label2 } = getLabels()

          const resetLabels = () => {
            if (label1 && label2 && chart.series[0]) {
              const lastPoint = chart.series[0].data[
                chart.series[0].data.length - 1
              ] as Highcharts.Point & TimeSeriesPoint

              setLabels(label1, label2, lastPoint)
            }
          }

          resetLabels()

          Highcharts.addEvent(
            chart.container,
            "mousemove",
            function (event: Highcharts.PointerEventObject) {
              const point = chart.series[0]?.searchPoint(event, true) as
                | (Highcharts.Point & TimeSeriesPoint)
                | undefined

              const { label1, label2 } = getLabels()

              // Check if point is valid and has defined x and y
              // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
              if (point && label1 && label2 && point.x !== undefined && point.y !== undefined) {
                setLabels(label1, label2, point)
                // lastPoint = lastPoint // Update lastPoint on mousemove
              }
            }
          )

          Highcharts.addEvent(
            chart.container,
            "touchmove",
            function (event: Highcharts.PointerEventObject) {
              const point = chart.series[0]?.searchPoint(event, true) as
                | (Highcharts.Point & TimeSeriesPoint)
                | undefined

              // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
              if (point && label1 && label2 && point.x !== undefined && point.y !== undefined) {
                setLabels(label1, label2, point)
              }
            }
          )

          // Mouseleave event to reset labelsx
          Highcharts.addEvent(chart.container, "mouseleave", function () {
            resetLabels()
          })
        },
      },
    },
    series: data.map((line, index) => {
      const color = line.color ?? defaultColor

      // eslint-disable-next-line @typescript-eslint/no-base-to-string
      const fillColorStart = Highcharts.color(color).setOpacity(0.1).get().toString()
      // const fillColorEnd = Highcharts.color(color).setOpacity(0).get().toString()

      return {
        ...line,
        type: "areaspline",
        id: line.identifier,
        data: line.data,
        color,
        animation: { defer: index * 1000 },
        yAxis: index,
        threshold: 0, // INVERTED APPEARENCE
        zones: [
          {
            value: 0,
            fillColor: {
              linearGradient: { x1: 0, x2: 0, y1: 0, y2: 1 },
              stops: [
                [0, "transparent"],
                [1, fillColorStart],
              ],
            },
          },
          {
            fillColor: {
              linearGradient: { x1: 0, x2: 0, y1: 0, y2: 1 },
              stops: [
                [0, fillColorStart],
                [1, "transparent"],
              ],
            },
          },
        ],
      }
    }),
    xAxis: {
      margin: 0,
      tickWidth: 0,
      visible: axes,
      type: "datetime",
      lineColor: "#FFFFFF1A",
      dateTimeLabelFormats: { day: "%d %b" },
      crosshair: { dashStyle: "Dash", color: defaultColor },
      labels: {
        y: 16,
        padding: 0,
        style: { fontSize: "12px", color: "#ABAEB9" },
      },
    },
    yAxis: [
      {
        ...yAxisOptions,
        plotLines: [
          {
            value: 0,
            width: 1,
            color: "#2D3247",
            dashStyle: "LongDash",
            label: {
              text: "0",
              align: "right",
              style: { color: "#ABAEB9" },
            },
          },
          {
            value: maxValue,
            color: "#21263D",
            width: 1,
            dashStyle: "LongDash",
            label: {
              text: formatCurrency(maxValue),
              align: "left",
              style: { color: "#777E8C" },
            },
          },
          {
            value: minValue,
            color: "#21263D",
            width: 1,
            dashStyle: "LongDash",
            label: {
              text: formatCurrency(minValue),
              align: "left",
              style: { color: "#777E8C" },
            },
          },
        ],
      },
      { ...yAxisOptions, opposite: true },
    ],
    plotOptions: {
      areaspline: {
        marker: { radius: 4, lineColor: "#666666", lineWidth: 1 },
      },
    },
    tooltip: {
      ...defaultChartOptions.tooltip,
      enabled: displayTooltip,
      formatter: function (this: Highcharts.TooltipFormatterContextObject) {
        if (!this.points) return ""

        return `
                <p style="color: #606B83;">
                  ${Highcharts.dateFormat("%d %b %I:%M %p", Number(this.points[0]?.x))}
                </p>
              `
      },
    },
  }

  return (
    <div className="relative flex h-60 shrink-0 flex-col border-t border-border-background p-4 lg:h-80 lg:border-none">
      <div className="flex justify-between">
        <div className="flex items-end gap-2 font-bold">
          <p id="label1"></p>
          <p id="label2"></p>
        </div>

        <div className="flex gap-2">
          <TabSwitch
            activeTab="line"
            className="w-fit"
            onChange={() => {}}
            tabs={[
              { label: "Line", value: "line" },
              { label: "Candle", value: "cnadle" },
            ]}
          />
          <TabSwitch
            activeTab="1D"
            className="w-fit"
            onChange={() => {}}
            tabs={[
              { label: "1H", value: "1H" },
              { label: "7H", value: "7H" },
              { label: "1D", value: "1D" },
              { label: "7D", value: "7D" },
            ]}
          />
        </div>
      </div>

      {!hasEnoughData ? (
        <div className="grid h-full place-content-center">
          <p className="text-center text-text-muted">
            Trade timeseries will be available in {waitTimeInMinutes} minutes
          </p>
        </div>
      ) : isLoading ? (
        <div className="grid h-full place-content-center">
          <Loader />
        </div>
      ) : (
        <HighchartsReact highcharts={Highcharts} options={options} />
      )}
    </div>
  )
}

export default SpotChart

interface Props3<T> {
  tabs: {
    value: T
    label: string
    Icon?: ForwardRefExoticComponent<Omit<LucideProps, "ref"> & RefAttributes<SVGSVGElement>>
  }[]
  activeTab: T
  size?: "small" | "medium" | "large"
  variant?: "default" | "secondary"
  className?: string
  pillClassname?: string
  role?: string
  onChange: (tab: T) => void
}

function TabSwitch<T extends string>({
  tabs,
  activeTab,
  onChange,
  className = "",
  pillClassname = "",
  size = "medium",
  variant = "default",
  role = "switch",
}: Props3<T>) {
  return (
    <div
      className={cn(
        "relative flex gap-1 border border-white/10 p-0.5 text-center",
        {
          "h-7 rounded-md": size === "small",
          "h-9 rounded-[10px]": size === "medium",
          "h-10 rounded-[10px]": size === "large",
        },
        className
      )}
    >
      {tabs.map((tab, index) => (
        <button
          key={index}
          onClick={(e) => {
            e.stopPropagation()
            onChange(tab.value)
          }}
          className={cn(
            "relative grid w-full place-content-center whitespace-nowrap transition",
            activeTab === tab.value ? "text-white" : "text-text-secondary",
            {
              "hover:bg-hover": variant === "default" && activeTab !== tab.value,
              "hover:bg-hover-secondary": variant === "secondary" && activeTab !== tab.value,
            },
            {
              "rounded-md px-1": size === "small",
              "rounded-lg px-2": size === "medium",
              "rounded-lg px-3": size === "large",
            }
          )}
        >
          <span className="relative z-10">{tab.Icon ? <tab.Icon size={16} /> : tab.label}</span>

          {activeTab === tab.value && (
            <motion.span
              layoutId={`pill-tab-${role}`}
              transition={{ type: "spring", duration: 0.3 }}
              className={cn(
                "absolute inset-0 z-0 rounded-md text-text",
                {
                  "border border-[#282D42] bg-white/10": variant === "default",
                  "bg-background": variant === "secondary",
                },
                pillClassname
              )}
            />
          )}
        </button>
      ))}
    </div>
  )
}
