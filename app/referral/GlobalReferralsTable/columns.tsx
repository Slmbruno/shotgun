import { createColumnHelper } from '@tanstack/react-table'
import Identicon from 'react-identicons'

import { Trade } from '../../../types'
import { formatAddress } from '../../../utils/format'
import { Cell } from '../../../components/tableCells'

const columnHelper = createColumnHelper<Trade>()

export const columns = [
  columnHelper.display({
    header: '#',
    cell: ({ row }) => <p className="text-text-muted">{row.index}</p>,
  }),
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
    header: 'Total Orders',
    cell: ({}) => <p>124</p>,
  }),
  columnHelper.display({
    header: 'Total Volume',
    cell: ({}) => <Cell value={10.62} />,
  }),
  columnHelper.display({
    header: 'Total Earnings',
    cell: ({}) => <Cell value={212} />,
  }),
]
