'use client'

import React from 'react'
import Highcharts from 'highcharts'
import HighchartsReact from 'highcharts-react-official'
import noData from 'highcharts/modules/no-data-to-display'

import { SeriesMap } from '../../utils/timeSeries'
import { ProtocolKeys } from '../../constants/markets'
import { CHART_COLORS, defaultChartOptions } from '../../utils/charts'

if (typeof Highcharts === 'object') {
  noData(Highcharts)
}

type Props = {
  data: {
    series: SeriesMap
    name: ProtocolKeys | undefined
  }[]
  cummulativeData: SeriesMap
}

const OIChart = ({ data, cummulativeData }: Props) => {
  const options: Highcharts.Options = {
    ...defaultChartOptions,
    chart: {
      ...defaultChartOptions.chart,
      type: 'column',
    },
    legend: {
      enabled: true,
      itemStyle: { color: '#A9B0D1' },
    },
    xAxis: {
      labels: { style: { color: '#2D3247' } },
      crosshair: true,
      type: 'datetime',
      dateTimeLabelFormats: { day: '%d %b' },
    },
    yAxis: {
      min: 0,
      allowDecimals: false,
      title: { text: '' },
      gridLineColor: '#2D3247',
      labels: { style: { color: '#2D3247' } },
    },
    series: [
      ...data.map((entry, index) => ({
        type: 'column' as const,
        color: CHART_COLORS[index % CHART_COLORS.length],
        stack: index,
        marker: { enabled: false },
        data: entry.series,
        name: entry.name,
      })),
      {
        type: 'line' as const,
        name: 'Cumulative',
        data: cummulativeData,
        color: '#ADD8E6',
        marker: { enabled: false },
      },
    ],
    plotOptions: {
      column: {
        stacking: 'normal',
        borderWidth: 0,
      },
    },
  }

  return (
    <HighchartsReact
      options={options}
      highcharts={Highcharts}
      containerProps={{ style: { width: '100%', height: '100%' } }}
    />
  )
}

export default OIChart
