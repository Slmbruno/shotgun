'use client'

import React from 'react'
import Highcharts from 'highcharts'
import HighchartsReact from 'highcharts-react-official'

const options: Highcharts.Options = {
  chart: {
    backgroundColor: 'transparent',
    type: 'column',
  },
  title: {
    text: '',
  },
  credits: { enabled: false },
  xAxis: [
    {
      labels: { style: { color: '#2D3247' } },
      categories: [
        'Jan',
        'Feb',
        'Mar',
        'Apr',
        'May',
        'Jun',
        'Jul',
        'Aug',
        'Sep',
        'Oct',
        'Nov',
        'Dec',
      ],
      crosshair: true,
    },
  ],
  yAxis: {
    allowDecimals: false,
    min: 0,
    title: { text: '' },
    gridLineColor: '#2D3247',
    labels: { style: { color: '#2D3247' } },
  },
  tooltip: {
    shared: true,
  },
  legend: {
    align: 'left',
    x: 80,
    verticalAlign: 'top',
    y: 60,
    floating: true,
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  series: [
    {
      name: 'Temperature',
      type: 'line',
      color: '#B3DAF6',
      data: [-13.6, -14.9, -5.8, -0.7, 3.1, 13.0, 14.5, 10.8, 5.8, -0.7, -11.0, -16.4],
      tooltip: {
        valueSuffix: '°C',
      },
    },
    {
      name: 'Precipitation',
      type: 'column',
      color: '#CDD2FB',
      stack: 0,
      data: [27.6, 28.8, 21.7, 34.1, 29.0, 28.4, 45.6, 51.7, 39.0, 60.0, 28.6, 32.1],
      tooltip: {
        valueSuffix: ' mm',
      },
      borderWidth: 0,
    },
    {
      name: 'New Series',
      type: 'column',
      stack: 0,
      color: '#99B78E',
      data: [39.0, 34.1, 29.0, 28.4, 21.7, 60.0, 28.6, 32.1, 45.6, 28.8, 51.7, 27.6],
      borderWidth: 0,
      tooltip: {
        valueSuffix: ' random',
      },
    },
  ],
  plotOptions: {
    column: {
      stacking: 'normal',
    },
  },
}

const Chart: React.FC = () => {
  return <HighchartsReact highcharts={Highcharts} options={options} />
}

export default Chart
