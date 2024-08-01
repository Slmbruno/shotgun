'use client'

import React from 'react'
import Highcharts from 'highcharts'
import HighchartsReact from 'highcharts-react-official'

const OIChart = () => {
  const options: Highcharts.Options = {
    chart: {
      backgroundColor: 'transparent',
      type: 'column',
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

export default OIChart
