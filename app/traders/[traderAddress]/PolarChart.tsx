'use client'

import React from 'react'
import Highcharts from 'highcharts'
import HighchartsMore from 'highcharts/highcharts-more'
import HighchartsReact from 'highcharts-react-official'

HighchartsMore(Highcharts)

const PolarChart = ({ data }: { data: { value: number; label: string }[] }) => {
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
          console.log(this.pos % data.length)
          const dataPoint = data[this.pos % data.length]
          return dataPoint?.label
        },
      },
    },
    yAxis: {
      min: 0,
      gridLineWidth: 1,
      gridLineColor: '#21263D',
      gridLineInterpolation: 'polygon',
      tickAmount: 1,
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
    series: [
      {
        data: data.map((item) => item.value),
        type: 'area',
        color: '#C4FFAF',
        fillColor: 'rgba(196, 255, 175, 0.1)',
      },
    ],
  }

  return <HighchartsReact highcharts={Highcharts} options={options} />
}

export default PolarChart
