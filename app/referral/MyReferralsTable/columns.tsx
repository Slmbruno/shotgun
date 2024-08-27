import { createColumnHelper } from '@tanstack/react-table'

import { cn } from '../../../utils'
import { formatAmount } from '../../../utils/format'
import { UserReferralStats } from '../hooks/useUserLeaderboardQuery'
import { Cell, DateCell, TraderCell } from '../../../components/tableCells'

const columnHelper = createColumnHelper<UserReferralStats>()

export const columns = [
  columnHelper.display({
    header: 'Address',
    cell: ({ row }) => <TraderCell address={row.original.parent_address} />,
  }),
  columnHelper.display({
    header: 'Tier',
    cell: ({ row }) => (
      <div
        className={cn(
          'text-los grid h-fit place-content-center rounded-full bg-primary bg-opacity-5 px-[10px] py-1 capitalize',
          row.original.tier.includes('1')
            ? 'bg-primary bg-opacity-5 text-primary'
            : 'bg-yellow-400 bg-opacity-5 text-yellow-500'
        )}
      >
        {row.original.tier.replace('_', ' ')}
      </div>
    ),
  }),
  columnHelper.display({
    header: 'Date Registered',
    cell: ({ row }) => <DateCell timestamp={Number(row.original.date_registered)} />,
  }),
  columnHelper.display({
    header: 'Total Users',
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
    header: 'Total Points',
    cell: ({ row }) => <p>{formatAmount(row.original.total_points, { decimals: 0 })}</p>,
  }),
]
