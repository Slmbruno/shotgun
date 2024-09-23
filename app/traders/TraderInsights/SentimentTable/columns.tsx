import { createColumnHelper } from '@tanstack/react-table'

import { Image, ImagesStack, Separator } from '../../../../components/ui'

import { cn } from '../../../../utils'
import { MarketGlobalStats } from '../../../../types'
import { PROTOCOLS } from '../../../../constants/protocols'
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
          src={row.original.aggregate_by === 'TOKEN' ? row.original.token.image : ''}
        />
        <p>{row.original.aggregate_by === 'TOKEN' ? row.original.token.denom : ''}</p>
      </div>
    ),
  }),
  columnHelper.display({
    header: 'Markets',
    cell: ({ row }) =>
      row.original.aggregate_by === 'TOKEN' ? (
        <ImagesStack images={row.original.protocols.map((e) => PROTOCOLS[e].image)} />
      ) : (
        <>--/--</>
      ),
  }),
  columnHelper.display({
    header: 'Size',
    cell: ({ row }) => (
      <div>
        <p>
          {formatAmount(row.original.long_total_volume + row.original.short_total_volume, {
            abbreviate: true,
          })}
        </p>
        <p className="text-text-secondary">
          {row.original.long_total_count + row.original.short_total_count} Traders
        </p>
      </div>
    ),
  }),
  columnHelper.display({
    header: 'Volume',
    cell: ({ row }) => (
      <p>
        {formatAmount(row.original.long_total_volume + row.original.short_total_volume, {
          abbreviate: true,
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
              { decimals: 0 }
            )}
          </p>

          <Separator orientation="vertical" className="h-3" />

          <p className={cn(isShort ? 'text-[#C46363]' : 'text-[#539A67]')}>
            {isShort ? 'Short' : 'Long'}
          </p>
        </div>
      )
    },
  }),
]
