'use client'

import React from 'react'
import Highcharts from 'highcharts'
import HighchartsReact from 'highcharts-react-official'
import noData from 'highcharts/modules/no-data-to-display'

import { SeriesMap } from '../../utils/timeSeries'
import { formatPercentage } from '../../utils/format'
import { CHART_COLORS, defaultChartOptions } from '../../utils/charts'

if (typeof Highcharts === 'object') {
  noData(Highcharts)
}

type Props = {
  data: {
    series: SeriesMap
    name: string | undefined
  }[]
}

const FundingRateChart = ({ data }: Props) => {
  const options: Highcharts.Options = {
    ...defaultChartOptions,
    legend: {
      ...defaultChartOptions.legend,
      enabled: true,
    },
    xAxis: {
      crosshair: true,
      type: 'datetime',
      labels: { style: { color: '#2D3247' } },
      dateTimeLabelFormats: { day: '%d %b' },
    },
    yAxis: {
      allowDecimals: true,
      title: { text: '' },
      gridLineColor: '#2D3247',
      labels: {
        format: '{value}%',
        style: { color: '#2D3247' },
      },
    },
    series: data.map((entry, index) => ({
      type: 'line',
      color: CHART_COLORS[index % CHART_COLORS.length],
      stack: index,
      marker: { enabled: false },
      data: entry.series,
      name: entry.name,
    })),
    tooltip: {
      ...defaultChartOptions.tooltip,
      formatter: function (this: Highcharts.TooltipFormatterContextObject) {
        let pointsContent = ''

        if (!this.points) return ''

        this.points.forEach((point) => {
          pointsContent += `
            <div style="display: flex; align-items: center; gap: 16px; justify-content: space-between;">
              <div style="display: flex; align-items: center; gap: 4px; justify-content: space-between;">
                <span style="display: inline-block; width: 8px; height: 8px; border-radius: 2px; background-color: ${point.series.color};"></span>

                <p style="color: #ECEFF6; font-size: 0.875rem;">
                  ${point.series.name}:
                </p>
              </div>

              <p style="font-size: 0.75rem;">
               ${formatPercentage(Number(point.y), { decimals: 4 })}
              </p>
            </div>
        `
        })

        return `
            <div>
              <p style="color: #606B83; margin-bottom: 4px;">
                ${Highcharts.dateFormat('%d %b %I:%M %p', Number(this.points[0].x))}
              </p>
              
              <div style="display: flex; flex-direction: column; justify-items: center; gap: 8px;">
                ${pointsContent}
              </div>
            </div>
        `
      },
    },
  }

  return <HighchartsReact options={options} highcharts={Highcharts} />
}

export default FundingRateChart
