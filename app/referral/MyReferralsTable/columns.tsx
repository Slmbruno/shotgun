import { createColumnHelper } from '@tanstack/react-table'

import { Trade } from '../../../types'
import { Cell, DateCell, TraderCell } from '../../../components/tableCells'

const columnHelper = createColumnHelper<Trade>()

export const columns = [
  columnHelper.display({
    header: 'Address',
    cell: ({ row }) => <TraderCell address={row.original.wallet_address} />,
  }),
  columnHelper.display({
    header: 'Tier',
    cell: ({}) => (
      <div className="grid h-fit place-content-center rounded-full bg-primary bg-opacity-5 px-[10px] py-1 text-primary">
        Tier 1
      </div>
    ),
  }),
  columnHelper.display({
    header: 'Date Registered',
    cell: ({ row }) => <DateCell row={row} />,
  }),
  columnHelper.display({
    header: 'Total Users',
    cell: ({}) => <p>2</p>,
  }),
  columnHelper.display({
    header: 'Total Orders',
    cell: ({}) => <p>34</p>,
  }),
  columnHelper.display({
    header: 'Total Volume',
    cell: ({}) => <Cell value={100.62} />,
  }),
  columnHelper.display({
    header: 'Total Points',
    cell: ({}) => <p>241</p>,
  }),
]
