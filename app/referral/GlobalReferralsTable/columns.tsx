import { createColumnHelper } from '@tanstack/react-table'

import { ReferralStats } from '../../../types'
import { formatAmount } from '../../../utils/format'
import { TraderCell } from '../../../components/tableCells'
import VolumeCell from '../../../components/tableCells/VolumeCell'

const columnHelper = createColumnHelper<ReferralStats>()

export const columns = [
  columnHelper.display({
    header: '#',
    cell: ({ row }) => <p className="text-text-muted">{row.index}</p>,
  }),
  columnHelper.display({
    header: 'Address',
    cell: ({ row }) => <TraderCell data={row.original} />,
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
    header: 'Volume',
    cell: ({ row }) => <VolumeCell data={row.original} />,
  }),
  columnHelper.display({
    header: 'Earnings',
    cell: ({ row }) => (
      <p>{formatAmount(row.original.total_points, { decimals: 0, abbreviate: true })}</p>
    ),
  }),
]
