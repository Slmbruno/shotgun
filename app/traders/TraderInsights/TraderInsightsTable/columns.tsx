import { createColumnHelper } from '@tanstack/react-table'

import SizeCell from '../../../../components/tableCells/SizeCell'
import EntryCell from '../../../../components/tableCells/EntryCell'

import { Trade } from '../../../../types'
import { TraderAddressCell } from '../../../../components/tableCells'

const columnHelper = createColumnHelper<Trade>()

export const columns = [
  columnHelper.display({
    id: 'Trader',
    header: () => null,
    cell: ({ row }) => <TraderAddressCell data={row.original} />,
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
