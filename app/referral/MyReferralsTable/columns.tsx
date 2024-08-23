import { createColumnHelper } from '@tanstack/react-table'

import { Cell, DateCell, TraderCell } from '../../../components/tableCells'
import { UserReferralStats } from '../hooks/useUserLeaderboardQuery'

const columnHelper = createColumnHelper<UserReferralStats>()

export const columns = [
  columnHelper.display({
    header: 'Address',
    cell: ({ row }) => <TraderCell address={row.original.wallet_address} />, //?? child vs parent??
  }),
  columnHelper.display({
    header: 'Tier',
    cell: ({ row }) => (
      <div className="text-los grid h-fit place-content-center rounded-full bg-primary bg-opacity-5 px-[10px] py-1 text-loss-focus">
        {row.original.tier}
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
    cell: ({ row }) => <Cell value={row.original.total_points} />,
  }),
]
