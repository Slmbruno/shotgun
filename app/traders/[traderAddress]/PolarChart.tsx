'use client'

import React from 'react'
import Highcharts from 'highcharts'
import HighchartsMore from 'highcharts/highcharts-more'
import HighchartsReact from 'highcharts-react-official'

HighchartsMore(Highcharts)

const PolarChart = ({ data }: { data: number[] }) => {
  const options: Highcharts.Options = {
    chart: {
      polar: true,
      backgroundColor: 'transparent',
    },
    xAxis: {
      min: 0,
      max: 360,
      tickInterval: 360 / data.length,
      gridLineColor: '#21263D',
      gridLineWidth: 1,
      gridLineDashStyle: 'LongDash',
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
        pointStart: 0,
        pointInterval: 360 / data.length,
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
    series: [{ type: 'line', data, color: '#C4FFAF' }],
  }

  return <HighchartsReact highcharts={Highcharts} options={options} />
}

export default PolarChart
