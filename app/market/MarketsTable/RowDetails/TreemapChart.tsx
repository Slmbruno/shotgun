import Highcharts from 'highcharts'
import HighchartsReact from 'highcharts-react-official'
import HighchartsMore from 'highcharts/highcharts-more'
import HighchartsTreemap from 'highcharts/modules/treemap'
import HighchartsExporting from 'highcharts/modules/exporting'
import HighchartsAccessibility from 'highcharts/modules/accessibility'

import { useTradesQuery } from '../../../../hooks/queries'

import { SortDir, TradeStatus } from '../../../../types'
import { MarketKeys } from '../../../../constants/markets'
import { formatAddress, formatAmount } from '../../../../utils/format'

if (typeof Highcharts === 'object') {
  HighchartsMore(Highcharts)
  HighchartsTreemap(Highcharts)
  HighchartsExporting(Highcharts)
  HighchartsAccessibility(Highcharts)
}

interface Props {
  selectedTokens: string[]
  selectedProtocols: MarketKeys[]
}

const TreemapChart = ({ selectedProtocols, selectedTokens }: Props) => {
  const { data } = useTradesQuery(
    selectedTokens,
    selectedProtocols,
    TradeStatus.OPEN,
    'size',
    SortDir.DESC,
    10,
    0
  )

  const options: Highcharts.Options = {
    chart: {
      height: 688,
      margin: 8,
      backgroundColor: 'transparent',
    },
    tooltip: { enabled: false },
    series: [
      {
        type: 'treemap',
        layoutAlgorithm: 'squarified',
        data:
          data?.response.map((entry) => ({
            type: 'treemap',
            address: formatAddress(entry.wallet_address),
            value: Number(entry.size.toFixed(0)),
            amount: formatAmount(entry.size.toFixed(0), { shortenLongNumbers: true }),
            leverage: `${entry.leverage.toFixed(1)}x`,
            denom: entry.index_token.denom,
            color: {
              linearGradient: { x1: 0, x2: 0.5, y1: 0, y2: 0.5 },
              stops: entry.is_long
                ? [
                    [0, 'rgba(218, 95, 95, 0.6)'],
                    [1, 'rgba(218, 95, 95, 1)'],
                  ]
                : [
                    [0, 'rgba(83, 154, 103, 0.6)'],
                    [1, 'rgba(83, 154, 103, 1)'],
                  ],
            },
          })) || [],
      },
    ],
    title: { text: '' },
    credits: { enabled: false },
    accessibility: { enabled: false },
    exporting: {
      enabled: false,
      buttons: {
        contextButton: {
          menuItems: ['viewFullscreen', 'printChart', 'downloadPNG', 'downloadPDF', 'downloadSVG'],
        },
      },
    },
    plotOptions: {
      treemap: {
        borderRadius: 8,
        // borderWidth: 2,
        // borderColor: 'var(--bg-surface-1, #25293D)',
        dataLabels: {
          enabled: true,
          className: 'text-center',
          style: {
            textAlign: 'center',
            fontSize: '15px',
            textOutline: 'none',
            color: 'white',
          },
          formatter: function () {
            return (
              '<span class="font-bold text-center">' +
              // eslint-disable-next-line @typescript-eslint/ban-ts-comment
              //@ts-expect-error
              this.point.denom +
              '</span> ' +
              '<br>' +
              '<p>' +
              '<span class="text-base font-normal">' +
              // eslint-disable-next-line @typescript-eslint/ban-ts-comment
              //@ts-expect-error
              this.point.amount +
              '</span>' +
              '<span class="text-base font-extralight"> | </span>' +
              // eslint-disable-next-line @typescript-eslint/ban-ts-comment
              //@ts-expect-error
              this.point.leverage +
              '</span>' +
              '<br>' +
              '<span class="text-xs opacity-40">' +
              // eslint-disable-next-line @typescript-eslint/ban-ts-comment
              //@ts-expect-error
              this.point.address +
              '</span>'
            )
          },
        },
        colorByPoint: true,
        colors: ['#539A67', '#FFD700'],
        states: {
          hover: {
            borderColor: 'background-surface-1',
          },
        },
        // gapSize: 10,
      },
    },
  }

  return <HighchartsReact highcharts={Highcharts} options={options} />
}

export default TreemapChart
