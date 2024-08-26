'use client'

import React, { useMemo } from 'react'
import Highcharts from 'highcharts'
import HighchartsReact from 'highcharts-react-official'
import noData from 'highcharts/modules/no-data-to-display'

if (typeof Highcharts === 'object') {
  noData(Highcharts) // Initialize no data module
}

import { ReferralSeriesData } from './page'
import { TimeSeriesPoint } from '../../utils/timeSeries'

type Props = {
  data: ReferralSeriesData[]
}

const Chart = ({ data }: Props) => {
  const { tier1Series, tier2Series, cummulativeSeries } = useMemo(() => {
    let tier1Series: TimeSeriesPoint[] = []
    let tier2Series: TimeSeriesPoint[] = []
    let cummulativeSeries: TimeSeriesPoint[] = []

    data.forEach((e) => {
      tier1Series.push({ x: e.date, y: e.tier1 })
      tier2Series.push({ x: e.date, y: e.tier2 })
      cummulativeSeries.push({ x: e.date, y: e.total })
    })

    return { tier1Series, tier2Series, cummulativeSeries }
  }, [data])

  console.log('chart', { tier1Series, tier2Series, cummulativeSeries })

  const options: Highcharts.Options = {
    chart: {
      type: 'column',
      backgroundColor: 'transparent',
    },
    lang: {
      noData: 'No data to display',
    },
    noData: {
      style: {
        fontWeight: 'bold',
        fontSize: '13px',
        color: '#606B83',
      },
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
        data: tier1Series,
      },
      {
        name: 'Tier 2 - Daily',
        type: 'column',
        color: '#CDD2FB',
        stack: 0,
        borderWidth: 0,
        borderRadius: 0,
        data: tier2Series,
      },
      {
        name: 'Cum. Users',
        type: 'line',
        color: '#B3DAF6',
        marker: { enabled: false },
        data: cummulativeSeries,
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
