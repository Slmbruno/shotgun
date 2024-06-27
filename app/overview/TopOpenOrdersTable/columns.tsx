import { createColumnHelper } from '@tanstack/react-table'

import { TraderCell, SizeCell, EntryCell } from '../../../components/tableCells'

import { Trade } from '../../../types'

const columnHelper = createColumnHelper<Trade>()

export const columns = [
  columnHelper.display({
    header: 'Trader',
    cell: ({ row }) => <TraderCell data={row.original} />,
  }),
  columnHelper.display({
    header: 'Entry',
    cell: ({ row }) => <EntryCell row={row} />,
  }),
  columnHelper.accessor('size', {
    header: 'Size',
    cell: ({ row }) => <SizeCell data={row.original} />,
  }),
]
