import { createColumnHelper } from '@tanstack/react-table'

import { TraderStats } from '../../../types'
import { Cell, TraderCell } from '../../../components/tableCells'

const columnHelper = createColumnHelper<TraderStats>()

export const columns = [
  columnHelper.display({
    header: '#',
    cell: ({ row }) => <p className="text-text-muted">{row.index + 1}</p>,
  }),
  columnHelper.display({
    header: 'Trader',
    cell: ({ row }) => <TraderCell address={row.original.wallet_address} />,
  }),
  columnHelper.display({
    header: 'Followers',
    cell: ({ row }) => <p>{row.original.number_followers}</p>,
  }),
  columnHelper.display({
    header: 'PnL',
    cell: ({ row }) => <Cell value={row.original.pnl} />,
  }),
  columnHelper.display({
    header: 'ROI',
    cell: ({ row }) => <Cell value={row.original.roi} />,
  }),
  columnHelper.display({
    header: 'Win Rate',
    cell: ({ row }) => <p>{row.original.number_followers}</p>,
  }),
]
