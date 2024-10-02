import { createColumnHelper } from '@tanstack/react-table'

import { Cell, LiquidationCell } from '../../../../components/tableCells'

import { Trade } from '../../../../types'

const columnHelper = createColumnHelper<Trade>()

export const columns = [
  columnHelper.display({
    header: 'Liquidation',
    cell: ({ row }) => <LiquidationCell row={row} />,
  }),
  columnHelper.display({
    header: 'Funding',
    cell: ({ row }) => <Cell value={row.original.funding} className="text-end" decimals={2} />,
  }),
  columnHelper.display({
    header: 'Fees',
    cell: ({ row }) => <Cell value={row.original.fee} className="text-end" decimals={2} />,
  }),
]
