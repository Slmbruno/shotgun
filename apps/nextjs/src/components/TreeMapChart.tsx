import Highcharts from "highcharts"
import HighchartsReact from "highcharts-react-official"
import HighchartsMore from "highcharts/highcharts-more"
import HighchartsAccessibility from "highcharts/modules/accessibility"
import HighchartsExporting from "highcharts/modules/exporting"
import noData from "highcharts/modules/no-data-to-display"
import HighchartsTreemap from "highcharts/modules/treemap"

import { Trade } from "@shotgun/types"
import { formatAddress, formatAmount } from "@shotgun/utils/format"

import { defaultChartOptions } from "../constants/charts"

if (typeof Highcharts === "object") {
  noData(Highcharts)
  HighchartsMore(Highcharts)
  HighchartsTreemap(Highcharts)
  HighchartsExporting(Highcharts)
  HighchartsAccessibility(Highcharts)
}

interface Props {
  data?: Trade[]
}

const TreeMapChart = ({ data }: Props) => {
  const options: Highcharts.Options = {
    ...defaultChartOptions,
    chart: {
      ...defaultChartOptions.chart,
      margin: 2,
    },
    tooltip: {
      ...defaultChartOptions.tooltip,
      formatter: function () {
        return (
          '<span class="font-bold text-center">' +
          // eslint-disable-next-line @typescript-eslint/ban-ts-comment
          //@ts-expect-error
          this.point.denom +
          "</span> " +
          "<br>" +
          "<p>" +
          '<span class="text-base font-normal">' +
          // eslint-disable-next-line @typescript-eslint/ban-ts-comment
          //@ts-expect-error
          this.point.amount +
          "</span>" +
          '<span class="text-base font-extralight"> | </span>' +
          // eslint-disable-next-line @typescript-eslint/ban-ts-comment
          //@ts-expect-error
          this.point.leverage +
          "</span>" +
          "<br>" +
          '<span class="text-xs opacity-40">' +
          // eslint-disable-next-line @typescript-eslint/ban-ts-comment
          //@ts-expect-error
          this.point.address +
          "</span>"
        )
      },
    },
    series: [
      {
        type: "treemap",
        layoutAlgorithm: "squarified",
        data:
          data?.map((entry) => ({
            type: "treemap",
            address: formatAddress(entry.wallet_address),
            value: Number(entry.size.toFixed(0)),
            amount: formatAmount(entry.size.toFixed(0), { abbreviate: true }),
            leverage: `${entry.leverage?.toFixed(1)}x`,
            denom: entry.index_token.denom,
            color: {
              linearGradient: { x1: 0, x2: 0.5, y1: 0, y2: 0.5 },
              stops: entry.is_long
                ? [
                    [0, "rgba(83, 154, 103, 0.6)"],
                    [1, "rgba(83, 154, 103, 1)"],
                  ]
                : [
                    [0, "rgba(218, 95, 95, 0.6)"],
                    [1, "rgba(218, 95, 95, 1)"],
                  ],
            },
          })) ?? [],
        levels: [{ level: 1, borderColor: "var(--muted)" }],
      },
    ],
    plotOptions: {
      treemap: {
        dataLabels: {
          enabled: true,
          style: {
            textAlign: "center",
            fontSize: "15px",
            textOutline: "none",
            color: "white",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
            overflow: "hidden",
          },
          formatter: function () {
            return (
              '<span class="font-bold text-center truncate">' +
              // eslint-disable-next-line @typescript-eslint/ban-ts-comment
              //@ts-expect-error
              this.point.denom +
              "</span> " +
              "<br>" +
              "<p>" +
              '<span class="text-base font-normal">' +
              // eslint-disable-next-line @typescript-eslint/ban-ts-comment
              //@ts-expect-error
              this.point.amount +
              "</span>" +
              '<span class="text-base font-extralight truncate"> | </span>' +
              // eslint-disable-next-line @typescript-eslint/ban-ts-comment
              //@ts-expect-error
              this.point.leverage +
              "</span>" +
              "<br>" +
              '<span class="text-xs opacity-40 truncate">' +
              // eslint-disable-next-line @typescript-eslint/ban-ts-comment
              //@ts-expect-error
              this.point.address +
              "</span>"
            )
          },
        },

        colorByPoint: true,
        colors: ["var(--positive)", "var(--chart-1)"],
        states: {
          hover: {
            borderColor: "background-surface-1",
          },
        },
      },
    },
  }

  return <HighchartsReact options={options} highcharts={Highcharts} />
}

export default TreeMapChart
