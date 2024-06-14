import { createColumnHelper } from '@tanstack/react-table'

import { Image } from '../../../../components/ui'
import { MarketGlobalStats } from '../../../../types'
import { MARKETS } from '../../../../constants/markets'

const columnHelper = createColumnHelper<MarketGlobalStats>()

export const columns = [
  columnHelper.display({
    header: 'Token',
    cell: ({ row }) => (
      <div className="flex items-center gap-[6px]">
        <Image
          alt=""
          className="size-[14px] rounded-full border border-background-surface2"
          src={row.original.pair?.image}
        />
        <p>{row.original.pair?.denom}</p>
      </div>
    ),
  }),
  columnHelper.display({
    header: 'Markets',
    cell: ({ row }) => (
      <div>
        {row.original.protocol && (
          <Image
            alt=""
            className="size-[14px] rounded-full border border-background-surface2"
            src={MARKETS[row.original.protocol].image}
          />
        )}
      </div>
    ),
  }),
  columnHelper.display({
    header: 'Volume',
    cell: ({ row }) => <p>{row.original.long_total_volume + row.original.short_total_volume}</p>,
  }),
  columnHelper.display({
    header: 'Traders',
    cell: ({ row }) => <p>{row.original.long_total_count + row.original.short_total_count}</p>,
  }),
  columnHelper.display({
    header: 'Perform',
    cell: ({}) => <></>,
  }),
]
