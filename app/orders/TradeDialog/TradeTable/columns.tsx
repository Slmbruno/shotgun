import { createColumnHelper } from '@tanstack/react-table'

import Cell from '../../../../components/Cell'
import TimeCell from '../../../../components/TimeCell'
import DebtCell from '../../../../components/DebtCell'
import EntryCell from '../../../traders/TraderInsights/TraderInsightsTable/EntryCell'

import { Trade, TradeStatus } from '../../../../types'

const columnHelper = createColumnHelper<Trade>()

export const columns = [
  columnHelper.display({
    header: 'Time',
    cell: ({ row }) => <TimeCell timestamp={row.original.open_block_time} />,
  }),
  columnHelper.display({
    header: 'State',
    cell: ({ row }) => (
      <div>
        {row.original.status === TradeStatus.OPEN ? (
          <div className="flex items-center gap-1.5">
            <div className="size-2 rounded-full bg-[#80C69A]" />
            <p className="text-[#80C69A]">Open</p>
          </div>
        ) : (
          <div className="flex items-center gap-1.5">
            <div className="size-2 rounded-full bg-loss-light" />
            <p className="text-loss-light">Closed</p>
          </div>
        )}
      </div>
    ),
  }),
  columnHelper.display({
    header: 'Entry',
    cell: ({ row }) => <EntryCell row={row} />,
  }),
  columnHelper.display({
    header: 'Size',
    cell: ({ row }) => <DebtCell row={row} />,
  }),
  columnHelper.display({
    header: 'Paid Fees',
    cell: ({ row }) => <Cell colorCoded={false} value={row.original.fee} className="text-end" />,
  }),
  columnHelper.display({
    header: 'PnL',
    cell: ({ row }) => <Cell value={row.original.realised_pnl} className="text-end" />,
  }),
]
