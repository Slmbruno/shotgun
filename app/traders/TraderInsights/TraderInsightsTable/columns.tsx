import { createColumnHelper } from '@tanstack/react-table'
import Identicon from 'react-identicons'

import SizeCell from '../../../../components/tableCells/SizeCell'
import EntryCell from '../../../../components/tableCells/EntryCell'

import { Trade } from '../../../../types'
import { formatAddress } from '../../../../utils/format'

const columnHelper = createColumnHelper<Trade>()

export const columns = [
  columnHelper.display({
    id: 'Trader',
    header: () => null,
    cell: ({ row }) => (
      <div className="relative flex items-center gap-3">
        <div className="relative grid size-4">
          <div className="size-4 shrink-0 place-items-center overflow-hidden rounded-full border border-background-surface3">
            <Identicon string={row.original.wallet_address} size={16} />
          </div>
        </div>

        {formatAddress(row.original.wallet_address, true)}
      </div>
    ),
  }),
  columnHelper.display({
    id: 'Entry',
    header: () => null,
    cell: ({ row }) => <EntryCell row={row} />,
  }),
  columnHelper.display({
    id: 'Size',
    header: () => null,
    cell: ({ row }) => <SizeCell data={row.original} />,
  }),
]
