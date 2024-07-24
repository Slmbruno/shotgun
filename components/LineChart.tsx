import React, { useMemo } from 'react'
import Highcharts, { AnnotationsOptions } from 'highcharts'
import HighchartsReact from 'highcharts-react-official'

import AnnotationsFactory from 'highcharts/modules/annotations'

// init the module
if (typeof Highcharts === 'object') {
  AnnotationsFactory(Highcharts)
}

import { useCurrencyFormat } from '../hooks'

import { TimeSeriesMap } from '../utils/timeSeries'
import { formatPercentage } from '../utils/format'
import { TimeSeriesEvent } from '../types/timeSeries'

interface Props {
  data: TimeSeriesMap
  eventsData?: {
    x: string
    y: number
    stats: TimeSeriesEvent
  }[]
  axes?: boolean
  tooltipLabel?: boolean
  displayTooltip?: boolean
  tooltipFormatter?: (val: number) => void
}

const LineChart = ({
  data,
  eventsData,
  axes = true,
  tooltipLabel = false,
  displayTooltip = true,
  tooltipFormatter,
}: Props) => {
  const { formatTokenPrice } = useCurrencyFormat()
  const { formatCurrency } = useCurrencyFormat()

  console.log('data', data)
  console.log('eventsData', eventsData)

  const { maxValue, minValue, defaultColor } = useMemo(() => {
    let isNegative = false
    let maxValue = 0
    let minValue = Number.MAX_VALUE

    data.forEach((timeseries, index) => {
      if (timeseries.data.length === 0) return

      const datapoints = timeseries.data

      let initialValue = datapoints[0].y
      const latestValue = datapoints[datapoints.length - 1].y

      // calculates min values from timeseries
      datapoints.forEach((entry) => {
        // entry.y bugs because 0 is falsy
        const yValue = Number(entry.y)

        if (entry && entry.y !== null && entry.y !== undefined) {
          if (yValue < minValue) {
            minValue = yValue
          }

          if (yValue > maxValue) {
            maxValue = yValue
          }

          if (initialValue === null) {
            initialValue = yValue
          }
        }
      })

      if (index === 0) {
        isNegative = Number(latestValue) < Number(initialValue)
      }
    })

    return { maxValue, minValue, defaultColor: isNegative ? '#FA4D56' : '#4DFA8C' }
  }, [data])

  const annotations: AnnotationsOptions[] = [
    {
      draggable: '',
      labelOptions: {
        shape: '',
        backgroundColor: 'transparent',
        borderColor: 'transparent',
        verticalAlign: 'bottom',
        allowOverlap: false,
        overflow: 'justify',
        crop: true,
        style: {
          color: '#606B83',
          fontSize: '12px',
        },
        y: -20,
      },
      labels: Object.entries(eventsData || {}).map(([, entry]) => ({
        point: {
          xAxis: 0,
          yAxis: 0,
          x: Number(entry.x) * 1000,
          y: entry.y,
        },
        useHTML: true,
        format: `
             <div style="display: flex; flex-direction: column; align-items: center; color: white; font-size: 12px; gap: 2px;">
                  <p style="color: #606B83; font-size: 0.875rem;">${formatCurrency(entry.stats.event_data.size_delta)}</p>
                  <div style="width: 16px; height: 16px">
                    ${
                      entry.stats.event_key === 'INCREASE'
                        ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke="#606B83" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                    <path d="M8 13V3M3 8l5-5 5 5"/>
                                  </svg>`
                        : `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke="#606B83" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                    <path d="M8 3v10M3 8l5 5 5-5"/>
                                  </svg>`
                    }
                  </div>
              </div>
            `,
      })),
    },
  ]

  const yAxisOptions = {
    title: { text: '' },
    min: minValue,
    max: maxValue,
    gridLineWidth: 0,
    labels: { enabled: false },
  }

  const options = {
    series: data.map((line, index) => ({
      ...line,
      type: 'areaspline',
      id: String((line as any).identifier),
      data: line.data,
      threshold: 0, // INVERTED APPEARENCE
      zones: [
        {
          value: 0,
          color: '#FA4D56', // Red color for negative values
          fillColor: {
            linearGradient: { x1: 0, x2: 0, y1: 0, y2: 1 },
            stops: [
              [0, 'transparent'],
              [1, 'rgba(250,77,86,0.1)'], //red
            ],
          },
        },
        {
          color: '#4DFA8C', // Green color for positive values
          fillColor: {
            linearGradient: { x1: 0, x2: 0, y1: 0, y2: 1 },
            stops: [
              [0, 'rgba(77,250,140,0.1)'],
              [1, 'transparent'],
            ],
          },
        },
      ],
      yAxis: index,
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      //@ts-expect-error
      color: line?.color || defaultColor,
      animation: { defer: index * 1000 }, // animation delay
    })),
    chart: {
      type: 'areaspline',
      marginLeft: 0,
      marginRight: 0,
      marginBottom: axes ? 20 : 0,
      backgroundColor: 'transparent',
      zooming: {
        type: 'x',
        resetButton: {
          theme: {
            r: 6,
            fill: '#1B1F30',
            stroke: '#3C435D',
            style: { color: '#A9B0D1' },
            states: {
              hover: {
                fill: '#1F2437',
                style: { color: 'white' },
              },
            },
          },
          position: { x: -2, y: -10 },
        },
      },
    },
    title: { text: '' },
    subtitle: { text: '' },
    legend: { enabled: false },
    credits: { enabled: false },
    exporting: { enabled: false },
    accessibility: { enabled: true },
    xAxis: {
      visible: axes,
      type: 'datetime',
      tickWidth: 0,
      lineColor: '#A9B0D1',
      crosshair: {
        dashStyle: 'Dash',
        color: defaultColor,
      },
      dateTimeLabelFormats: { day: '%d %b' },
      labels: {
        y: 16,
        padding: 0,
        style: { fontSize: '12px', color: '#A9B0D1' },
      },
      margin: 0,
    },
    yAxis: [
      {
        ...yAxisOptions,
        plotLines: [
          {
            value: 0, // Position of the line at Y = 0
            width: 1, // Width of the line
            color: '#21263D', // Color of the line
            //  zIndex: 5, To ensure the line is above other elements
          },
        ],
      },
      {
        ...yAxisOptions,
        opposite: true, // y axis displayed on the opposite side
      },
    ],
    annotations: annotations,
    plotOptions: {
      areaspline: {
        marker: { radius: 4, lineColor: '#666666', lineWidth: 1 },
      },
      series: {
        lineWidth: 1,
        marker: { enabled: false },
        animation: { duration: 1000 },
        threshold: null,
        states: { select: { color: '#A9B0D1' } },
        color: {
          linearGradient: {
            x1: 0,
            x2: 0,
            y1: 0,
            y2: 1,
          },
          stops: [
            [0, '#ff0000'],
            [1, '#0000ff'],
          ],
        },
      },
    },
    tooltip: {
      padding: 8,
      outside: true,
      borderRadius: 6,
      shared: true,
      shadow: false,
      useHTML: true,
      enabled: displayTooltip,
      backgroundColor: '#25293D',
      style: {
        zIndex: 9999, // Set a high z-index value
      },
      formatter: function (this: Highcharts.TooltipFormatterContextObject) {
        let pointsContent = ''

        if (!this.points) return ''

        this.points.forEach((point) => {
          pointsContent += `
              <div>
                  ${
                    data.length === 1
                      ? `
                      ${
                        tooltipLabel
                          ? `
                          <div style="display: flex; align-items: center; gap: 4px; margin-bottom: 2px;">
                            <div style="color: ${point.series.color};">&#9679;</div>
                            <p style="color: #A9B0D1; font-size: 0.875rem;">${point.series.name}</p>
                          </div>
                        `
                          : ''
                      }

                        <div style="color: #ECEFF6; font-size: 0.875rem;">
                          ${
                            tooltipFormatter
                              ? tooltipFormatter(Number(point.y))
                              : formatTokenPrice(Number(point.y), true)
                          }
                            (X = ${Number(point.x)})
                            (Y = ${Number(point.y)})

                        </div>
                      `
                      : `
                      ${
                        tooltipLabel
                          ? `
                            <div style="display: flex; align-items: center; gap: 4px; margin-bottom: 2px;">
                              <div style="color: ${point.series.color};">&#9679;</div>
                              <p style="color: #A9B0D1; font-size: 0.875rem;">${point.series.name}</p>
                            (X = ${Number(point.x)})

                            </div>
                            `
                          : ''
                      }

                        <div style="display: flex; align-items: end; gap: 4px">
                          <p style="color: #ECEFF6; font-size: 0.875rem;">
                            ${
                              tooltipFormatter
                                ? // eslint-disable-next-line @typescript-eslint/ban-ts-comment
                                  //@ts-expect-error
                                  tooltipFormatter(Number(point.point.value))
                                : // eslint-disable-next-line @typescript-eslint/ban-ts-comment
                                  //@ts-expect-error
                                  formatTokenPrice(Number(point.point.value), true)
                            }
                          </p>

                          <p style="color: ${Number(point.y) < 0 ? '#FA4D56' : '#4DFA8C'}; font-size: 0.75rem; ">
                            (${Number(point.y) > 0 ? '+' : ''}${formatPercentage(Number(point.y))})
                          </p>
                        </div>
                      `
                  }
              </div>
          `
        })

        // Fallback
        if (data.length > 1 && data[1].data.length === 0) {
          pointsContent += `
            <div>
            ${
              tooltipLabel
                ? `
              <div style="display: flex; align-items: center; gap: 4px; margin-bottom: 2px;">
                <div style="color: ${
                  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
                  //@ts-expect-error
                  data[1].color
                };">&#9679;</div>
                <p style="color: #A9B0D1; font-size: 0.875rem;">${
                  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
                  //@ts-expect-error
                  data[1].name
                }</p>
                
              </div>
              `
                : ''
            }
           
              <div style="display: flex; align-items: center; gap: 4px">
                <p style="color: #606B83; font-size: 0.875rem;">
                  (Not Found)
                </p>
              </div>
            </div>
          `
        }

        return `
                <div>
                  <div style="display: flex; flex-direction: column; justify-items: center; gap: 8px;">
                    ${pointsContent}
                  </div>

                  <p style="color: #606B83; margin-top: 4px;">
                    ${Highcharts.dateFormat('%d %b %I:%M %p', Number(this.points[0].x))}
                  </p>
                </div>
              `
      },
    },
  }

  return (
    <HighchartsReact
      highcharts={Highcharts}
      options={options}
      containerProps={{ style: { width: '100%', height: '100%' } }}
    />
  )
}

export default LineChart
