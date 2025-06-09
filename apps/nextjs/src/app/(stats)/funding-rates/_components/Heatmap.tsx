import React, { useMemo, useState } from "react"
import Highcharts from "highcharts"
import HighchartsReact from "highcharts-react-official"
import heatmap from "highcharts/modules/heatmap"

import { Slider } from "~/components/ui"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/Select"

import { defaultChartOptions } from "~/constants/charts"
import { generateData } from "../mockdata"

if (typeof Highcharts === "object") {
  heatmap(Highcharts)
}
const daysArray = [1, 7, 14, 30, 90, 180, 360] as const
type Days = (typeof daysArray)[number]

const Heatmap = () => {
  const [days, setDays] = useState<Days>(90)
  const [sliderValue, setSliderValue] = useState(150)

  const { seriesData, xAxisCategories, yAxisCategories } = useMemo(() => generateData(days), [days])

  const options = useMemo(() => {
    return {
      ...defaultChartOptions,
      chart: {
        ...defaultChartOptions.chart,
        type: "heatmap",
        boost: { boostThreshold: 100 },
      },
      xAxis: {
        ...defaultChartOptions.xAxis,
        categories: xAxisCategories,
        labels: {
          ...(defaultChartOptions.xAxis as Highcharts.XAxisOptions).labels,
          useHTML: true,
          formatter: function (this: Highcharts.AxisLabelsFormatterContextObject) {
            const date = new Date(this.value as number)
            const day = String(date.getDate()).padStart(2, "0")
            const month = String(date.getMonth() + 1).padStart(2, "0")
            return `${day}/${month}`
          },
        },
      },
      yAxis: {
        ...defaultChartOptions.yAxis,
        categories: yAxisCategories,
      },
      colorAxis: {
        min: -sliderValue,
        max: sliderValue,
        tickInterval: 1,
        // range: 101,
        stops: [
          [0, "var(--destructive)"],
          [0.5, "var(--chart-alert)"],
          [1, "var(--positive)"],
        ],
      },
      legend: {
        align: "right",
        layout: "vertical",
        margin: 0,
        verticalAlign: "top",
        y: 25,
        symbolHeight: 280,
      },
      series: [
        {
          borderWidth: 0,
          data: seriesData,
          tooltip: {
            headerFormat: "",
            pointFormat:
              "<b>Date:</b> {point.x}<br/><b>Category:</b> {point.y}<br/><b>Value:</b> {point.value}",
          },
          accessibility: {
            enabled: false,
          },
        },
      ],
    }
  }, [seriesData, sliderValue, xAxisCategories, yAxisCategories])

  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="hidden text-lg font-semibold lg:mb-6 lg:block lg:text-2xl">Funding Rate</h1>

        <div className="flex gap-5">
          <div className="mb-3 w-fit">
            <p className="mb-1">Color Slider</p>
            <Slider
              defaultValue={[150]}
              min={50}
              max={200}
              step={1}
              onValueChange={(val) => setSliderValue(val[0] ?? 0)}
            />
            {sliderValue}
          </div>

          <Select defaultValue="Open Interest">
            <SelectTrigger className="lg:w-[150px]">
              <SelectValue placeholder="Sort By" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Open Interest">Open Interest</SelectItem>
              <SelectItem value="Market Cap">Market Cap</SelectItem>
            </SelectContent>
          </Select>

          <Select
            defaultValue={days.toString()}
            onValueChange={(val) => setDays(Number(val) as Days)}
          >
            <SelectTrigger className="lg:w-[150px]">
              <SelectValue placeholder="Sort By" />
            </SelectTrigger>
            <SelectContent>
              {daysArray.map((value) => (
                <SelectItem key={value} value={value.toString()}>
                  {value}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <HighchartsReact key={sliderValue} highcharts={Highcharts} options={options} />
    </>
  )
}

export default Heatmap
