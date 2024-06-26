import { createColumnHelper } from '@tanstack/react-table'

import { Trade, TradeStatus } from '../../../types'
import SizeCell from '../../../components/tableCells/SizeCell'
import EntryCell from '../../../components/tableCells/EntryCell'
import { TraderAddressCell } from '../../../components/tableCells'

const columnHelper = createColumnHelper<Trade>()

export const columns = [
  columnHelper.display({
    header: 'Trader',
    cell: ({ row }) => <TraderAddressCell row={row} />,
  }),
  columnHelper.display({
    header: 'Entry',
    cell: ({ row }) => (
      <div className="flex">
        <EntryCell row={row} />
        {row.original.status === TradeStatus.LIQUIDATED && (
          <p className="border border-[#E57070] px-2 py-1 text-[#E57070]">LIQUIDATED</p>
        )}
      </div>
    ),
  }),
  columnHelper.accessor('size', {
    header: 'Size',
    cell: ({ row }) => <SizeCell data={row.original} />,
  }),
]
