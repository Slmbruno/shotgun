'use client'

import { ChevronRight } from 'lucide-react'
import { createColumnHelper } from '@tanstack/react-table'
import { AnimatePresence, motion } from 'framer-motion'

import { Cell } from '../../../components/tableCells'
import { Image, ImagesStack } from '../../../components/ui'
import CurrencyCell from '../../../components/tableCells/CurrencyCell'

import { cn } from '../../../utils'
import { MarketGlobalStats } from '../../../types'
import { MARKETS } from '../../../constants/markets'
import { formatPercentage } from '../../../utils/format'

const columnHelper = createColumnHelper<MarketGlobalStats>()

export const columns = [
  columnHelper.display({
    id: 'expander',
    cell: ({ row }) => (
      <AnimatePresence>
        <motion.div
          initial={{ rotate: 0, transformOrigin: 'center' }}
          animate={{ rotate: row.getIsExpanded() ? 90 : 0 }}
          transition={{ duration: 0.2 }}
          style={{ display: 'inline-block' }}
        >
          <ChevronRight size={16} />
        </motion.div>
      </AnimatePresence>
    ),
  }),
  columnHelper.display({
    header: 'Market',
    cell: ({ row }) => (
      <div className="flex items-center gap-3">
        {row.original.aggregated_by === 'TOKEN' ? (
          <>
            <Image alt="" src={row.original.pair?.image || ''} className="size-6 rounded-full" />
            <div>
              <p>{row.original.pair?.denom}</p>
              <ImagesStack
                className="mt-1"
                images={row.original.protocols.map((entry) => MARKETS[entry].image)}
              />
            </div>
          </>
        ) : row.original.aggregated_by === 'PROTOCOL' ? (
          <>
            <Image
              alt=""
              src={MARKETS[row.original.protocol].image}
              className="size-6 rounded-full"
            />
            <div>
              <p>{MARKETS[row.original.protocol].name}</p>
              <ImagesStack className="mt-1" images={row.original.pairs.map((pair) => pair.image)} />
            </div>
          </>
        ) : (
          <>N / A</>
        )}
      </div>
    ),
  }),
  columnHelper.display({
    header: 'Open Interest',
    cell: ({ row }) => (
      <CurrencyCell
        vol={row.original.long_total_volume + row.original.short_total_volume}
        orders={row.original.long_total_count + row.original.short_total_count}
      />
    ),
  }),
  columnHelper.display({
    header: 'Long Volume',
    cell: ({ row }) => (
      <CurrencyCell vol={row.original.long_total_volume} orders={row.original.long_total_count} />
    ),
  }),
  columnHelper.display({
    header: 'Short Volume',
    cell: ({ row }) => (
      <CurrencyCell vol={row.original.short_total_volume} orders={row.original.short_total_count} />
    ),
  }),
  columnHelper.display({
    header: 'Avg. Funding Rate',
    cell: ({}) => {
      return (
        <Cell colorCoded={false} value={55.53} percentage className="text-end text-loss-focus" />
      )
    },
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
