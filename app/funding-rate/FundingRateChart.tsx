'use client'

import React from 'react'
import Highcharts from 'highcharts'
import HighchartsReact from 'highcharts-react-official'

import { useDateFormat } from '../../hooks'

import { SeriesMap } from '../../utils/timeSeries'
import { formatPercentage } from '../../utils/format'

type Props = {
  data: {
    series: SeriesMap
    name: string | undefined
  }[]
}

const colors = [
  '#FDA4A4',
  '#FDEEA4',
  '#C2FDA4',
  '#A4FDD1',
  '#B3A4FD',
  '#FDA4FD',
  '#F9627B',
  '#99B78E',
  '#A4E2FD',
]

const FundingRateChart = ({ data }: Props) => {
  const formatDate = useDateFormat()

  const options: Highcharts.Options = {
    credits: { enabled: false },
    exporting: { enabled: false },
    accessibility: { enabled: true },
    chart: {
      backgroundColor: 'transparent',
    },
    title: { text: '' },
    tooltip: {
      padding: 8,
      outside: true,
      borderRadius: 6,
      shared: true,
      shadow: false,
      useHTML: true,
      enabled: true,
      backgroundColor: '#25293D',
      style: {
        zIndex: 9999,
        color: '#FFFFFF',
      },
      // formatter: function () {
      //   let xValue = this.x // Access the y value
      //   let yValue = this.y // Access the y value
      //   let pointColor = this.point.color // Get the point color
      //   let circleStyle = `background-color: ${pointColor}; width: 8px; height: 8px; border-radius: 2px; margin-right: 8px;`

      //   return `
      //    <div style="display: flex; flex-direction: column; justify-items: center; gap: 8px;">
      //     <strong style="color: #A9B0D1;">${formatDate(xValue)}</strong>
      //     <div style="display: flex; flex-direction: row; align-items: center; gap: 8px;">
      //       <div style="${circleStyle}"/>
      //       <span>${this.series.name}</span>: $${formatPercentage(yValue, { decimals: 4 })}
      //     </div>
      //   </div>
      //   ` // Format as currency
      // },
      // formatter: function (this: Highcharts.TooltipFormatterContextObject) {
      //   return `
      //           <div>
      //             <div style="display: flex; flex-direction: column; justify-items: center; gap: 8px;">
      //                ${formatPercentage(this.y)}
      //             </div>
      //           </div>
      //         `
      // },
    },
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
      color: colors[index % colors.length],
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
