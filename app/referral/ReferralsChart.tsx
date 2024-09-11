'use client'

import React, { useMemo } from 'react'
import Highcharts from 'highcharts'
import HighchartsReact from 'highcharts-react-official'
import noData from 'highcharts/modules/no-data-to-display'

import { ReferralSeriesData } from './page'
import { TimeSeriesPoint } from '../../utils/timeSeries'
import { defaultChartOptions } from '../../utils/charts'

if (typeof Highcharts === 'object') {
  noData(Highcharts)
}

type Props = {
  data: ReferralSeriesData[]
}

const Chart = ({ data }: Props) => {
  const { tier1Series, tier2Series, cummulativeSeries } = useMemo(() => {
    const tier1Series: TimeSeriesPoint[] = []
    const tier2Series: TimeSeriesPoint[] = []
    const cummulativeSeries: TimeSeriesPoint[] = []

    data.forEach((e) => {
      tier1Series.push({ x: e.date, y: e.tier1 })
      tier2Series.push({ x: e.date, y: e.tier2 })
      cummulativeSeries.push({ x: e.date, y: e.total })
    })

    return { tier1Series, tier2Series, cummulativeSeries }
  }, [data])

  const options: Highcharts.Options = {
    ...defaultChartOptions,
    chart: {
      ...defaultChartOptions.chart,
      type: 'column',
    },
    legend: { itemStyle: { color: '#A9B0D1' } },
    xAxis: [
      {
        labels: { style: { color: '#2D3247' } },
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
