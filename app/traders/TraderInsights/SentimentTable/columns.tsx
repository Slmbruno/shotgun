import { createColumnHelper } from '@tanstack/react-table'

import { Image, ImagesStack } from '../../../../components/ui'

import { cn } from '../../../../utils'
import { MarketGlobalStats } from '../../../../types'
import { MARKETS } from '../../../../constants/markets'
import { formatAmount, formatPercentage } from '../../../../utils/format'

const columnHelper = createColumnHelper<MarketGlobalStats>()

export const columns = [
  columnHelper.display({
    header: 'Token',
    cell: ({ row }) => (
      <div className="flex items-center gap-[6px]">
        <Image
          alt=""
          className="size-[14px] rounded-full border border-background-surface2"
          src={row.original.aggregate_by === 'TOKEN' ? row.original.pair.image : ''}
        />
        <p>{row.original.aggregate_by === 'TOKEN' ? row.original.pair.denom : ''}</p>
      </div>
    ),
  }),
  columnHelper.display({
    header: 'Markets',
    cell: ({ row }) =>
      row.original.aggregate_by === 'TOKEN' ? (
        <ImagesStack images={row.original.protocols.map((e) => MARKETS[e].image)} />
      ) : (
        <>N / A</>
      ),
  }),
  columnHelper.display({
    header: 'Volume',
    cell: ({ row }) => (
      <p className="text-loss-focus">
        {formatAmount(row.original.long_total_volume + row.original.short_total_volume, {
          shortenLongNumbers: true,
        })}
      </p>
    ),
  }),
  columnHelper.display({
    header: 'Traders',
    cell: ({ row }) => <p>{row.original.long_total_count + row.original.short_total_count}</p>,
  }),
  columnHelper.display({
    header: 'Sentiment',
    cell: ({ row }) => {
      const { short_total_volume, long_total_volume } = row.original

      const isShort = short_total_volume > long_total_volume

      const biggestPercentage = isShort ? short_total_volume : long_total_volume

      return (
        <div className="flex items-center gap-1">
          <p>
            {formatPercentage(
              (biggestPercentage * 100) / (short_total_volume + long_total_volume),
              undefined,
              true
            )}
          </p>

          <div className="h-full w-px bg-border" />
          <p className={cn(isShort ? 'text-loss-light' : 'text-profit-light')}>
            {isShort ? 'Short' : 'Long'}
          </p>
        </div>
      )
    },
  }),
]
