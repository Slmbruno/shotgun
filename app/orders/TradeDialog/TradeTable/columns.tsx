import { createColumnHelper } from '@tanstack/react-table'

import Cell from '../../../../components/Cell'
import DateCell from '../../../../components/DateCell'
import DebtCell from '../../../../components/DebtCell'
import EntryCell from '../../../traders/TraderInsights/TraderInsightsTable/EntryCell'

import { Trade } from '../../../../types'

const columnHelper = createColumnHelper<Trade>()

export const columns = [
  columnHelper.display({
    header: 'Time',
    cell: ({ row }) => <DateCell row={row} />,
  }),
  // columnHelper.display({
  //   header: 'Trader',
  //   cell: ({ row }) => <TraderAddressCell row={row} image />,
  // }),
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
    cell: ({ row }) => <Cell colorCoded={false} value={row.original.fee} className="text-end" />,
  }),
  columnHelper.display({
    header: 'PnL',
    cell: ({ row }) => <Cell value={row.original.realised_pnl} className="text-end" />,
  }),
]
