import { createColumnHelper } from '@tanstack/react-table'

import EntryCell from '../../../../components/tableCells/EntryCell'

import { Trade } from '../../../../types'
import { Cell, DebtCell, TraderAddressCell } from '../../../../components/tableCells'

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
  columnHelper.display({
    header: 'Size',
    cell: ({ row }) => <DebtCell row={row} />,
  }),
  columnHelper.display({
    header: 'Paid Fees',
    cell: ({ row }) => <Cell colorCoded={false} value={row.original.fee} decimals={2} />,
  }),
  columnHelper.display({
    header: 'Unr. PnL',
    cell: ({ row }) => <Cell value={row.original.unrealised_pnl} decimals={2} />,
  }),
]
