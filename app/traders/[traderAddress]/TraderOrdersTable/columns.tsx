import { ChevronRight } from 'react-feather'
import { createColumnHelper } from '@tanstack/react-table'

import Cell from '../../../../components/Cell'
import TimeCell from '../../../../components/TimeCell'
import EntryCell from '../../TraderInsights/TraderInsightsTable/EntryCell'

import { Trade } from '../../../../types'
import { MARKETS } from '../../../../constants/markets'
import LiquidationCell from '../../../../components/LiquidationCell'

const columnHelper = createColumnHelper<Trade>()

export const columns = [
  columnHelper.accessor('open_block_time', {
    header: 'Time',
    enableSorting: true,
    cell: ({ row }) => <TimeCell timestamp={row.original.open_block_time} />,
  }),
  columnHelper.display({
    header: 'Protocol',
    cell: ({ row }) => (
      <p className="capitalize text-text-secondary">
        {`${MARKETS[row.original.protocol].name} • ${MARKETS[row.original.protocol].chain.toLowerCase()}`}
      </p>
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
