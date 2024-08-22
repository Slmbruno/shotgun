import { createColumnHelper } from '@tanstack/react-table'

import { Cell, TraderCell } from '../../../components/tableCells'
import { ReferralStats } from '../hooks/useReferralStatsQuery'

const columnHelper = createColumnHelper<ReferralStats>()

export const columns = [
  columnHelper.display({
    header: 'Address',
    cell: ({ row }) => <TraderCell address={row.original.wallet_address} />,
  }),
  columnHelper.display({
    header: 'Tier',
    cell: ({}) => (
      <div className="text-los grid h-fit place-content-center rounded-full bg-primary bg-opacity-5 px-[10px] py-1 text-loss-focus">
        Tier 1
      </div>
    ),
  }),
  columnHelper.display({
    header: 'Date Registered',
    cell: ({ row }) => (
      <p className="text-loss-focus">
        TODO
        {/* <DateCell row={row} /> */}
      </p>
    ),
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
