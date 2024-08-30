'use client'

import React from 'react'
import Highcharts from 'highcharts'
import HighchartsMore from 'highcharts/highcharts-more'
import HighchartsReact from 'highcharts-react-official'

import { formatPercentage } from '../../../../utils/format'

// init the module
if (typeof Highcharts === 'object') {
  HighchartsMore(Highcharts)
}

type Data = { value: number; label: string }[]
const BullBearsChart = ({ data, data2 }: { data: Data; data2: Data }) => {
  const options: Highcharts.Options = {
    chart: {
      polar: true,
      backgroundColor: 'transparent',
    },
    xAxis: {
      min: 0,
      max: 360,
      lineColor: '#21263D',
      tickInterval: 360 / data.length,
      gridLineColor: '#21263D',
      gridLineWidth: 1,
      gridLineDashStyle: 'LongDash',
      labels: {
        style: { color: '#fff' },
        formatter: function () {
          const dataPoint = data[this.pos / (360 / data.length)]
          return dataPoint?.label
        },
      },
    },
    yAxis: {
      min: 0,
      max: 100,
      gridLineWidth: 1,
      gridLineColor: '#21263D',
      gridLineInterpolation: 'polygon',
      tickAmount: 1,
      showFirstLabel: false,
    },
    tooltip: {
      padding: 8,
      outside: true,
      borderRadius: 6,
      shadow: false,
      useHTML: true,
      formatter: function (this: Highcharts.TooltipFormatterContextObject) {
        return `
                <div>
                  <div style="display: flex; flex-direction: column; justify-items: center; gap: 8px;">
                     ${formatPercentage(this.y)}
                  </div>
                </div>
              `
      },
    },
    plotOptions: {
      series: {
        // pointStart: 180,
        pointInterval: 360 / data.length,
        marker: {
          enabled: false, // Disable point markers
        },
      },
      column: {
        pointPadding: 0,
        groupPadding: 0,
      },
    },
    title: { text: '' },
    subtitle: { text: '' },
    legend: { enabled: false },
    credits: { enabled: false },
    exporting: { enabled: false },
    accessibility: { enabled: true },
    series: [
      {
        data: data.map((item) => item.value),
        type: 'line',
        color: '#C4FFAF',
        lineWidth: 1,
        // fillColor: 'rgba(196, 255, 175, 0.1)',
      },
      {
        data: data2.map((item) => item.value),
        type: 'line',
        color: '#F98E93',
        lineWidth: 1,
        // fillColor: 'rgba(196, 255, 175, 0.1)',
      },
    ],
  }

  return (
    <HighchartsReact
      highcharts={Highcharts}
      options={options}
      containerProps={{ style: { width: '100%', height: '100%' } }}
    />
  )
}

export default BullBearsChart
