'use client'

import React, { useMemo } from 'react'
import Highcharts from 'highcharts'
import HighchartsReact from 'highcharts-react-official'

import { ReferralSeriesData } from './page'
import { TimeSeriesResponse } from '../../types/timeSeries'

type Props = {
  data: ReferralSeriesData[]
}

const Chart = ({ data }: Props) => {
  const { tier1Series, tier2Series, cummulativeSeries } = useMemo(() => {
    let tier1Series: TimeSeriesResponse = {}
    let tier2Series: TimeSeriesResponse = {}
    let cummulativeSeries: TimeSeriesResponse = {}

    data.forEach((e) => {
      tier1Series = { ...tier1Series, [e.date]: e.tier1 }
      tier2Series = { ...tier2Series, [e.date]: e.tier2 }
      cummulativeSeries = { ...cummulativeSeries, [e.date]: e.total }
    })

    return { tier1Series, tier2Series, cummulativeSeries }
  }, [data])
  console.log('data', data)
  console.log({ tier1Series, tier2Series, cummulativeSeries })
  const options: Highcharts.Options = {
    chart: {
      type: 'column',
      backgroundColor: 'transparent',
    },
    title: { text: '' },
    credits: { enabled: false },
    exporting: { enabled: false },
    accessibility: { enabled: true },
    xAxis: [
      {
        labels: { style: { color: '#2D3247' } },
        // categories: [
        //   'Jan',
        //   'Feb',
        //   'Mar',
        //   'Apr',
        //   'May',
        //   'Jun',
        //   'Jul',
        //   'Aug',
        //   'Sep',
        //   'Oct',
        //   'Nov',
        //   'Dec',
        // ],
        crosshair: true,
      },
    ],
    yAxis: {
      min: 0,
      allowDecimals: false,
      title: { text: '' },
      gridLineColor: '#2D3247',
      labels: { style: { color: '#2D3247' } },
    },
    tooltip: { shared: true },
    legend: { itemStyle: { color: '#A9B0D1' } },
    series: [
      {
        name: 'Tier 1 - Daily',
        type: 'column',
        color: '#99B78E',
        stack: 0,
        borderWidth: 0,
        borderRadius: 0,
        data: [27.6, 28.8, 21.7, 34.1, 29.0, 28.4, 45.6, 51.7, 39.0, 60.0, 28.6, 32.1],
      },
      {
        name: 'Tier 2 - Daily',
        type: 'column',
        color: '#CDD2FB',
        stack: 0,
        borderWidth: 0,
        borderRadius: 0,
        data: [39.0, 34.1, 29.0, 28.4, 21.7, 60.0, 28.6, 32.1, 45.6, 28.8, 51.7, 27.6],
      },
      {
        name: 'Cum. Users',
        type: 'line',
        color: '#B3DAF6',
        marker: { enabled: false },
        data: [50, 32, 35, 32, 54, 80, 70, 60, 80, 85, 90, 95],
      },
    ],
    plotOptions: {
      column: {
        stacking: 'normal',
      },
    },
  }

  return <HighchartsReact highcharts={Highcharts} options={options} />
}

export default Chart
