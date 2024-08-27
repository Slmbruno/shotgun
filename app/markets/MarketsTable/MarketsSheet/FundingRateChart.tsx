'use client'

import React from 'react'
import Highcharts from 'highcharts'
import HighchartsReact from 'highcharts-react-official'
import { TimeSeriesMap } from '../../../../utils/timeSeries'

type Props = {
  data: TimeSeriesMap
}

const FundingRateChart = ({ data }: Props) => {
  const options: Highcharts.Options = {
    chart: {
      backgroundColor: 'transparent',
    },
    title: { text: '' },
    credits: { enabled: false },
    exporting: { enabled: false },
    accessibility: { enabled: true },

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
    tooltip: { shared: true },
    legend: { itemStyle: { color: '#A9B0D1' } },
    series: [
      {
        type: 'line',
        color: '#B3DAF6',
        marker: { enabled: false },
        data: data.length > 0 ? data[0].data : [],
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

export default FundingRateChart
