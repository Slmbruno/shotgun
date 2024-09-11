'use client'

import React from 'react'
import Highcharts from 'highcharts'
import HighchartsReact from 'highcharts-react-official'
import noData from 'highcharts/modules/no-data-to-display'

import { SeriesMap } from '../../utils/timeSeries'
import { CHART_COLORS, defaultChartOptions } from '../../utils/charts'

if (typeof Highcharts === 'object') {
  noData(Highcharts)
}

type Props = {
  data: {
    series: SeriesMap
    name: string | undefined
  }[]
}

const FundingRateChart = ({ data }: Props) => {
  console.log(data)
  const options: Highcharts.Options = {
    ...defaultChartOptions,
    legend: { itemStyle: { color: '#A9B0D1' } },
    xAxis: {
      labels: { style: { color: '#2D3247' } },
      crosshair: true,
      type: 'datetime',
      dateTimeLabelFormats: { day: '%d %b' },
    },
    yAxis: {
      allowDecimals: true,
      title: { text: '' },
      gridLineColor: '#2D3247',
      labels: {
        style: { color: '#2D3247' },
      },
    },
    series: data.map((entry, index) => ({
      type: 'line',
      color: CHART_COLORS[index % CHART_COLORS.length],
      stack: index,
      marker: { enabled: false },
      data: entry.series,
      name: entry.name,
    })),
  }

  return (
    <HighchartsReact
      options={options}
      highcharts={Highcharts}
      containerProps={{ style: { width: '100%', height: '100%' } }}
    />
  )
}

export default FundingRateChart
