import { createColumnHelper } from '@tanstack/react-table'

import { ReferralStats } from '../hooks/useReferralStatsQuery'
import { Cell, TraderCell } from '../../../components/tableCells'
import { formatAmount } from '../../../utils/format'

const columnHelper = createColumnHelper<ReferralStats>()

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
    cell: ({ row }) => <p>{row.original.total_users}</p>,
  }),
  columnHelper.display({
    header: 'Total Orders',
    cell: ({ row }) => <p>{row.original.total_orders}</p>,
  }),
  columnHelper.display({
    header: 'Total Volume',
    cell: ({ row }) => <Cell value={row.original.total_volume} />,
  }),
  columnHelper.display({
    header: 'Total Earnings / Points',
    cell: ({ row }) => <p>{formatAmount(row.original.total_points, { decimals: 0 })}</p>,
  }),
]
