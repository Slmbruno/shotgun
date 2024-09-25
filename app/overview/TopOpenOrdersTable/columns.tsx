import { createColumnHelper } from '@tanstack/react-table'

import { SizeCell, EntryCell, TraderAddressCell, Cell } from '../../../components/tableCells'

import { Trade } from '../../../types'

const columnHelper = createColumnHelper<Trade>()

export const columns = [
  columnHelper.display({
    header: 'Trader',
    cell: ({ row }) => <TraderAddressCell data={row.original} image />,
  }),
  columnHelper.display({
    header: 'Entry',
    cell: ({ row }) => <EntryCell row={row} />,
  }),
  columnHelper.accessor('size', {
    header: 'Size',
    cell: ({ row }) => <SizeCell data={row.original} />,
  }),
  columnHelper.display({
    header: 'Unr. PnL',
    cell: ({ row }) => <Cell value={row.original.unrealised_pnl} />,
  }),
]
