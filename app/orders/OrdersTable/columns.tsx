import { ChevronRight } from 'react-feather'
import { createColumnHelper } from '@tanstack/react-table'

import Cell from '../../../components/Cell'
import TimeCell from '../../../components/TimeCell'
import EntryCell from '../../traders/TraderInsights/TraderInsightsTable/EntryCell'

import { Trade, TradeStatus } from '../../../types'
import LiquidationCell from '../../../components/LiquidationCell'
import TraderAddressCell from '../../../components/TraderAddressCell'

const columnHelper = createColumnHelper<Trade>()

export const columns = [
  columnHelper.accessor('open_block_time', {
    header: 'Time',
    enableSorting: true,
    cell: ({ row }) => <TimeCell timestamp={row.original.open_block_time} />,
  }),
  columnHelper.display({
    header: 'Protocol',
    cell: ({ row }) => <TraderAddressCell row={row} />,
  }),
  columnHelper.display({
    header: 'Entry',
    cell: ({ row }) => (
      <div className="flex">
        <EntryCell row={row} />
        {row.original.status === TradeStatus.LIQUIDATED && (
          <p className="border border-[#E57070] px-2 py-1 text-[#E57070]">LIQUIDATED</p>
        )}
      </div>
    ),
  }),
  columnHelper.accessor('size', {
    header: 'Size',
    cell: ({ row }) => <Cell value={row.original.size} colorCoded={false} className="text-end" />,
  }),
  columnHelper.display({
    header: 'Leverage',
    cell: ({ row }) => <p className="text-end">{row.original.leverage.toFixed(1)}x</p>,
  }),
  columnHelper.display({
    header: 'Liq. Price',
    cell: ({ row }) => (
      <LiquidationCell
        price={row.original.index_token.price}
        liquidationPrice={row.original.liquidation_price}
      />
    ),
  }),
  columnHelper.display({
    header: 'Paid Fees',
    cell: ({ row }) => <Cell value={row.original.fee} colorCoded={false} className="text-end" />,
  }),
  columnHelper.display({
    header: 'PnL',
    cell: ({ row }) => <Cell value={row.original.realised_pnl} className="text-end" />,
  }),
  columnHelper.display({
    id: 'expander',
    header: () => null,
    cell: () => <ChevronRight className="stroke-text-muted" size={16} />,
  }),
]
