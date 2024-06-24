import React from 'react'
import Highcharts from 'highcharts'
import HighchartsMore from 'highcharts/highcharts-more'
import HighchartsReact from 'highcharts-react-official'

HighchartsMore(Highcharts)

const PolarChart: React.FC = () => {
  const data = [
    { value: 1, label: 'ROI' },
    { value: 8, label: 'PnL' },
    { value: 2, label: 'Leverage' },
  ]

  const options: Highcharts.Options = {
    chart: {
      polar: true,
      backgroundColor: 'transparent', // Remove background color
    },
    title: { text: '' },
    xAxis: {
      tickInterval: 360 / data.length,
      min: 0,
      max: 360,
      labels: {
        formatter: function () {
          const label = data.find((item) => item.value === this.value)
          return label ? label.label : ''
        },
      },
      gridLineColor: '#21263D',
      gridLineWidth: 1,
      gridLineDashStyle: 'LongDash',
    },
    yAxis: {
      min: 0,
      gridLineWidth: 1,
      gridLineColor: '#21263D',
    },
    plotOptions: {
      series: {
        pointStart: 0,
        pointInterval: 360 / data.length,
      },
      column: {
        pointPadding: 0,
        groupPadding: 0,
      },
    },
    credits: { enabled: false },
    series: [
      {
        type: 'area',
        name: 'Area',
        data: data.map((item) => item.value),
        color: '#C4FFAF',
      },
    ],
  }

  return (
    <div className="">
      <HighchartsReact highcharts={Highcharts} options={options} />
    </div>
  )
}

export default PolarChart
