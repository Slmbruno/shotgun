import { createColumnHelper } from '@tanstack/react-table'

import LiquidationCell from '../../../components/tableCells/LiquidationCell'
import { Cell, EntryCell, SizeCell, TraderAddressCell } from '../../../components/tableCells'

import { Trade } from '../../../types'
import { getTimeDifference } from '../../../utils'

const columnHelper = createColumnHelper<Trade>()

export const columns = [
  columnHelper.accessor('open_block_time', {
    header: '',
    enableSorting: true,
    cell: ({ row }) => (
      <p className="text-xs text-text-secondary">
        {getTimeDifference(row.original.open_block_time)}
      </p>
    ),
  }),
  columnHelper.display({
    header: 'Protocol',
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
  columnHelper.accessor('leverage', {
    header: 'Leverage',
    cell: ({ row }) => <p>{row.original.leverage.toFixed(1)}x</p>,
  }),
  columnHelper.display({
    header: 'Liq. Price',
    cell: ({ row }) => <LiquidationCell row={row} />,
  }),
  columnHelper.display({
    header: 'Paid Fees',
    cell: ({ row }) => <Cell value={row.original.fee} colorCoded={false} decimals={2} />,
  }),
  columnHelper.display({
    header: 'Unr. PnL',
    cell: ({ row }) => <Cell value={row.original.unrealised_pnl} decimals={2} />,
  }),
  columnHelper.display({
    header: 'PnL',
    cell: ({ row }) => <Cell value={row.original.realised_pnl} />,
  }),
]
