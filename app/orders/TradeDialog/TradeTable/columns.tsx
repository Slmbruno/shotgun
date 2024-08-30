import { createColumnHelper } from '@tanstack/react-table'

import EntryCell from '../../../../components/tableCells/EntryCell'

import { Trade, TradeStatus } from '../../../../types'
import { Cell, DebtCell, TimeCell } from '../../../../components/tableCells'

const columnHelper = createColumnHelper<Trade>()

export const columns = [
  // columnHelper.display({
  //   header: 'Time',
  //   cell: ({ row }) => <TimeCell timestamp={row.original.open_block_time} />,
  // }),
  // columnHelper.display({
  //   header: 'State',
  //   cell: ({ row }) => (
  //     <div>
  //       {row.original.status === TradeStatus.OPEN ? (
  //         <div className="flex items-center gap-1.5">
  //           <div className="size-2 rounded-full bg-[#80C69A]" />
  //           <p className="text-[#80C69A]">Open</p>
  //         </div>
  //       ) : (
  //         <div className="flex items-center gap-1.5">
  //           <div className="size-2 rounded-full bg-loss-light" />
  //           <p className="text-loss-light">Closed</p>
  //         </div>
  //       )}
  //     </div>
  //   ),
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
