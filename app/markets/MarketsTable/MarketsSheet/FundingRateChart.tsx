import React from 'react'
import Highcharts from 'highcharts'
import HighchartsReact from 'highcharts-react-official'

const FundingRateChart = () => {
  const options: Highcharts.Options = {
    chart: {
      backgroundColor: 'transparent',
      type: 'line',
    },
    title: { text: '' },
    credits: { enabled: false },
    exporting: { enabled: false },
    accessibility: { enabled: true },
    xAxis: {
      min: 0,
      gridLineWidth: 1,
      lineColor: '#2D3247',
      gridLineColor: '#2D3247',
      labels: { style: { color: '#606B83' } },
    },
    yAxis: {
      title: { text: '' },
      gridLineColor: '#2D3247',
      labels: { style: { color: '#606B83' } },
    },
    tooltip: {
      padding: 8,
      borderRadius: 6,
      shared: true,
      shadow: false,
      enabled: true,
      backgroundColor: '#25293D',
      style: { color: '#ffffff' },
    },
    legend: {
      enabled: false,
      // padding: 100,
      // itemMarginBottom: 16,
      // layout: 'vertical',
      // align: 'right',
      // verticalAlign: 'middle',
      // itemStyle: {
      //   color: 'white',
      //   opacity: 0.6,
      // },
      // itemHoverStyle: {
      //   color: 'white',
      //   opacity: 1,
      // },
      // labelFormatter: function () {
      //   const series = this as Highcharts.Series
      //   const lastDataPoint = series.data[series.data.length - 1]?.y
      //   const color = lastDataPoint ? (lastDataPoint > 0 ? '#7FC292' : '#F9627B') : ''

      //   return `<p>${series.name} <span style="color: ${color}">${formatPercentage(lastDataPoint)}</span></p>`
      // },
    },

    series: [
      {
        name: 'GMX',
        type: 'line',
        // color: 'red',
        data: [
          Math.floor(Math.random() * 100),
          -Math.floor(Math.random() * 100),
          Math.floor(Math.random() * 100),
          -Math.floor(Math.random() * 100),
          -Math.floor(Math.random() * 100),
          Math.floor(Math.random() * 100),
          Math.floor(Math.random() * 100),
          Math.floor(Math.random() * 100),
        ],
        // events: {
        //   mouseOver: function () {
        //     this.chart.legend.allItem.update({
        //       itemStyle: {
        //         opacity: 1,
        //       },
        //     })
        //   },
        //   mouseOut: function () {
        //     this.chart.legend.update({
        //       itemStyle: {
        //         opacity: 0.5,
        //       },
        //     })
        //   },
        // },
      },
      {
        name: 'Hyperfluid',
        type: 'line',
        // color: 'red',
        data: [
          -Math.floor(Math.random() * 100),
          Math.floor(Math.random() * 100),
          -Math.floor(Math.random() * 100),
          Math.floor(Math.random() * 100),
          -Math.floor(Math.random() * 100),
          Math.floor(Math.random() * 100),
          Math.floor(Math.random() * 100),
          -Math.floor(Math.random() * 100),
        ],
      },
      {
        name: 'Kwenta',
        type: 'line',
        // color: 'red',
        data: [
          Math.floor(Math.random() * 100),
          -Math.floor(Math.random() * 100),
          Math.floor(Math.random() * 100),
          -Math.floor(Math.random() * 100),
          Math.floor(Math.random() * 100),
          Math.floor(Math.random() * 100),
          Math.floor(Math.random() * 100),
          -Math.floor(Math.random() * 100),
        ],
      },
      {
        name: 'Drift',
        type: 'line',
        // color: 'red',
        data: [
          Math.floor(Math.random() * 100),
          -Math.floor(Math.random() * 100),
          Math.floor(Math.random() * 100),
          Math.floor(Math.random() * 100),
          Math.floor(Math.random() * 100),
          -Math.floor(Math.random() * 100),
          Math.floor(Math.random() * 100),
          Math.floor(Math.random() * 100),
        ],
      },
      {
        name: 'dYdX',
        type: 'line',
        // color: 'red',
        data: [
          Math.floor(Math.random() * 100),
          -Math.floor(Math.random() * 100),
          -Math.floor(Math.random() * 100),
          Math.floor(Math.random() * 100),
          -Math.floor(Math.random() * 100),
          -Math.floor(Math.random() * 100),
          -Math.floor(Math.random() * 100),
          Math.floor(Math.random() * 100),
        ],
      },
      {
        name: 'GMX v2',
        type: 'line',
        // color: 'red',
        data: [
          Math.floor(Math.random() * 100),
          Math.floor(Math.random() * 100),
          -Math.floor(Math.random() * 100),
          Math.floor(Math.random() * 100),
          -Math.floor(Math.random() * 100),
          Math.floor(Math.random() * 100),
          Math.floor(Math.random() * 100),
          Math.floor(Math.random() * 100),
        ],
      },
      {
        name: 'Vertex',
        type: 'line',
        // color: 'red',
        data: [
          Math.floor(Math.random() * 100),
          Math.floor(Math.random() * 100),
          -Math.floor(Math.random() * 100),
          Math.floor(Math.random() * 100),
          -Math.floor(Math.random() * 100),
          Math.floor(Math.random() * 100),
          Math.floor(Math.random() * 100),
          Math.floor(Math.random() * 100),
        ],
      },
      {
        name: 'Polynomial',
        type: 'line',
        // color: 'red',
        data: [
          Math.floor(Math.random() * 100),
          Math.floor(Math.random() * 100),
          -Math.floor(Math.random() * 100),
          -Math.floor(Math.random() * 100),
          Math.floor(Math.random() * 100),
          Math.floor(Math.random() * 100),
          -Math.floor(Math.random() * 100),
          Math.floor(Math.random() * 100),
        ],
      },
    ],
  }

  return (
    <HighchartsReact
      highcharts={Highcharts}
      options={options}
      containerProps={{ style: { width: '100%', height: '100%', padding: 16 } }}
    />
  )
}

export default FundingRateChart
