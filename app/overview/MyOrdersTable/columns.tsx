import { createColumnHelper } from '@tanstack/react-table'

import { Image } from '../../../components/ui'
import { EntryCell, SizeCell } from '../../../components/tableCells'

import { Trade } from '../../../types'
import { getTimeDifference } from '../../../utils'
import { MARKETS } from '../../../constants/markets'

const columnHelper = createColumnHelper<Trade>()

export const columns = [
  columnHelper.accessor('open_block_time', {
    header: 'Time',
    enableSorting: true,
    cell: ({ row }) => (
      <p className="text-text-muted">{getTimeDifference(row.original.open_block_time)}</p>
    ),
  }),
  columnHelper.display({
    header: 'Protocol',
    cell: ({ row }) => (
      <div className="flex gap-2">
        <Image
          alt=""
          src={MARKETS[row.original.protocol].image}
          width={16}
          height={16}
          className="rounded-full"
        />
        <p className="capitalize">{`${MARKETS[row.original.protocol].name}`}</p>
      </div>
    ),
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
