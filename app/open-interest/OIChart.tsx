'use client'

import React from 'react'
import Highcharts from 'highcharts'
import HighchartsReact from 'highcharts-react-official'

import { SeriesMap } from '../../utils/timeSeries'
import { ProtocolKeys } from '../../constants/markets'

type Props = {
  data: {
    series: SeriesMap
    name: ProtocolKeys | undefined
  }[]
  cummulativeData: SeriesMap
}

const colors = ['#B3DAF6', '#F6B3DA', '#DAF6B3', '#B3F6DA', '#DAF6B3']

const OIChart = ({ data, cummulativeData }: Props) => {
  const options: Highcharts.Options = {
    credits: { enabled: false },
    exporting: { enabled: false },
    accessibility: { enabled: true },
    chart: {
      backgroundColor: 'transparent',
      type: 'column',
    },
    title: { text: '' },
    tooltip: { shared: true },
    legend: { itemStyle: { color: '#A9B0D1' } },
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
        color: colors[index % colors.length],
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
        tooltip: { valueSuffix: ' units' },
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
