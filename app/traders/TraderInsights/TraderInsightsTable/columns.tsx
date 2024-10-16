import { createColumnHelper } from '@tanstack/react-table'

import SizeCell from '../../../../components/tableCells/SizeCell'
import EntryCell from '../../../../components/tableCells/EntryCell'

import { Trade } from '../../../../types'
import { TraderAddressCell } from '../../../../components/tableCells'

const columnHelper = createColumnHelper<Trade>()

export const columns = [
  columnHelper.display({
    header: 'Trader',
    cell: ({ row }) => <TraderAddressCell data={row.original} />,
  }),
  columnHelper.display({
    header: 'Entry',
    cell: ({ row }) => <EntryCell row={row} />,
  }),
  columnHelper.display({
    header: 'Size',
    cell: ({ row }) => <SizeCell data={row.original} />,
  }),
]
