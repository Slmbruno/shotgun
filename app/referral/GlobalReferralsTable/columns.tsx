import { createColumnHelper } from '@tanstack/react-table'

import { Trade } from '../../../types'
import { Cell, TraderCell } from '../../../components/tableCells'

const columnHelper = createColumnHelper<Trade>()

export const columns = [
  columnHelper.display({
    header: '#',
    cell: ({ row }) => <p className="text-text-muted">{row.index}</p>,
  }),
  columnHelper.display({
    header: 'Address',
    cell: ({ row }) => <TraderCell address={row.original.wallet_address} />,
  }),
  columnHelper.display({
    header: 'Users Registered',
    cell: ({}) => <p>124</p>,
  }),
  columnHelper.display({
    header: 'Total Orders',
    cell: ({}) => <p>124</p>,
  }),
  columnHelper.display({
    header: 'Total Volume',
    cell: ({}) => <Cell value={10.62} />,
  }),
  columnHelper.display({
    header: 'Total Earnings / Points',
    cell: ({}) => <Cell value={212} />,
  }),
]
