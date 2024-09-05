import { createColumnHelper } from '@tanstack/react-table'

import { Image } from '../../../components/ui'
import { Cell } from '../../../components/tableCells'

import { cn } from '../../../utils'
import { MarketGlobalStats } from '../../../types'
import { formatAmount, formatPercentage } from '../../../utils/format'

const columnHelper = createColumnHelper<MarketGlobalStats>()

export const columns = [
  columnHelper.display({
    header: 'Tokens',
    cell: ({ row }) => (
      <div className="flex items-center gap-3 truncate">
        {row.original.aggregate_by === 'TOKEN' && (
          <>
            <Image alt="" src={row.original.pair.image || ''} className="size-6 rounded-full" />
            <p className="truncate">{row.original.pair.denom}</p>
          </>
        )}
      </div>
    ),
  }),
  columnHelper.display({
    header: 'OI',
    cell: ({ row }) => (
      <p>
        {formatAmount(row.original.long_total_volume + row.original.short_total_volume, {
          abbreviate: true,
        })}
      </p>
    ),
  }),
  columnHelper.display({
    header: 'Funding',
    cell: ({ row }) =>
      row.original.aggregate_by === 'TOKEN' ? (
        <p className="text-end">
          {formatPercentage(row.original.avg_funding_rate, { decimals: 4 })}
        </p>
      ) : (
        <>--/--</>
      ),
  }),
  columnHelper.display({
    header: 'Sentiment',
    cell: ({ row }) => {
      const totalVolume = row.original.long_total_volume + row.original.short_total_volume

      const longPercentage = (row.original.long_total_volume * 100) / totalVolume

      return (
        <div className="flex w-full flex-col gap-2">
          {longPercentage > 50 ? (
            <p className="text-text-secondary">
              Long <span className="text-text">{formatPercentage(longPercentage)}</span>
            </p>
          ) : (
            <p className="text-text-secondary">
              Short <span className="text-text">{formatPercentage(100 - longPercentage)}</span>
            </p>
          )}
          <div className="flex h-1 w-full gap-1 rounded-3xl bg-[#C46363]">
            <div
              className={cn('h-full rounded-3xl bg-[#539A67]')}
              style={{ width: `${longPercentage}%` }}
            />
          </div>
        </div>
      )
    },
  }),
]
