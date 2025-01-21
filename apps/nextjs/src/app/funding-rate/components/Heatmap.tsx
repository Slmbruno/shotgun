import React, { useMemo } from "react"
import Highcharts from "highcharts"
import HighchartsReact from "highcharts-react-official"
import heatmap from "highcharts/modules/heatmap"

import { defaultChartOptions } from "~/constants/charts"
import { generateData } from "../mockdata"

if (typeof Highcharts === "object") {
  heatmap(Highcharts)
}

type Props = {
  days: number
  sliderValue: number
}

const Heatmap = ({ days, sliderValue }: Props) => {
  const { seriesData, xAxisCategories, yAxisCategories } = useMemo(() => generateData(days), [days])

  const options = useMemo(() => {
    return {
      ...defaultChartOptions,
      chart: {
        ...defaultChartOptions.chart,
        type: "heatmap",
        boost: { boostThreshold: 100 },
      },
      title: { text: "" },
      xAxis: {
        categories: xAxisCategories,
        title: { text: "" },
        labels: {
          useHTML: true,
          formatter: function (this: Highcharts.AxisLabelsFormatterContextObject) {
            const date = new Date(this.value as number)
            const day = String(date.getDate()).padStart(2, "0")
            const month = String(date.getMonth() + 1).padStart(2, "0")
            return `${day}/${month}`
          },
          style: { color: "white" },
        },
      },

      yAxis: {
        categories: yAxisCategories,
        title: { text: "" },
        labels: { style: { color: "white" } },
      },

      colorAxis: {
        min: -sliderValue,
        max: sliderValue,
        tickInterval: 1,
        // range: 101,
        stops: [
          [0, "#49015A"],
          [0.5, "#25B290"],
          [1, "#FB8910"],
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

  return <HighchartsReact key={sliderValue} highcharts={Highcharts} options={options} />
}

export default Heatmap
