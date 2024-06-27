import { createColumnHelper } from '@tanstack/react-table'
import Identicon from 'react-identicons'

import { Trade } from '../../../types'
import { Cell, DateCell } from '../../../components/tableCells'
import { formatAddress } from '../../../utils/format'

const columnHelper = createColumnHelper<Trade>()

export const columns = [
  columnHelper.display({
    header: 'Address',
    cell: ({ row }) => (
      <div className="flex items-center gap-2">
        <div className="grid size-4 place-items-center overflow-hidden rounded-full border-[2px] border-border-secondary">
          <Identicon string={row.original.wallet_address} size={16} />
        </div>
        <p>{formatAddress(row.original.wallet_address, true)}</p>
      </div>
    ),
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
    header: 'Total Orders',
    cell: ({}) => <p>124</p>,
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
