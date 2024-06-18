import { ChevronRight } from 'react-feather'
import { createColumnHelper } from '@tanstack/react-table'

import Cell from '../../../components/Cell'
import TimeCell from '../../../components/TimeCell'
import TraderAddressCell from '../../../components/TraderAddressCell'
import EntryCell from '../../traders/TraderInsights/TraderInsightsTable/EntryCell'

import { Trade } from '../../../types'
import { MARKETS } from '../../../constants/markets'

const columnHelper = createColumnHelper<Trade>()

export const columns = [
  columnHelper.accessor('open_block_time', {
    header: 'Time',
    enableSorting: true,
    cell: ({ row }) => <TimeCell timestamp={row.original.open_block_time} />,
  }),
  columnHelper.display({
    header: 'Trader',
    cell: ({ row }) => (
      <div>
        <TraderAddressCell row={row} />

        <p className="capitalize text-text-muted">
          {MARKETS[row.original.protocol].name +
            ' • ' +
            MARKETS[row.original.protocol].chain.toLowerCase()}
        </p>
      </div>
    ),
  }),
  columnHelper.display({
    header: 'Entry',
    cell: ({ row }) => <EntryCell row={row} />,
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
      <Cell value={row.original.liquidation_price} colorCoded={false} className="text-end" />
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
