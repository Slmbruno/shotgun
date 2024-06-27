import { createColumnHelper } from '@tanstack/react-table'

import { Trade } from '../../../types'
import { Cell, TraderCell } from '../../../components/tableCells'

const columnHelper = createColumnHelper<Trade>()

export const columns = [
  columnHelper.display({
    header: '#',
    cell: ({ row }) => <p className="text-text-muted">{row.index + 1}</p>,
  }),
  columnHelper.display({
    header: 'Trader',
    cell: ({ row }) => <TraderCell data={row.original} />,
  }),
  columnHelper.display({
    header: 'Followers',
    cell: ({}) => <p>50.1</p>,
  }),
  columnHelper.display({
    header: 'PnL',
    cell: ({}) => <Cell value={7634} colorCoded={false} />,
  }),
  columnHelper.display({
    header: 'ROI',
    cell: ({}) => <Cell value={4542} colorCoded={false} />,
  }),
  columnHelper.display({
    header: 'Win Rate',
    cell: ({}) => <p>50.1</p>,
  }),
]
