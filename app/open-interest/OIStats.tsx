import React from 'react'

import useOIRankingQuery, { OIRanking } from './useOIRRankingQuery'

import { Image } from '../../components/ui'

import { cn } from '../../utils'
import { formatAmount, formatPercentage } from '../../utils/format'
import { UseQueryResult } from '@tanstack/react-query'
import { MarketKeys, MARKETS } from '../../constants/markets'
import { parseAsString, useQueryState } from 'nuqs'

const StatsEntry = ({
  value,
  market,
  percentage,
}: {
  value: number | null
  market: MarketKeys
  percentage: boolean
}) => (
  <div className="flex items-center justify-between">
    <div className="flex items-center gap-2">
      <Image
        alt=""
        src={MARKETS[market].image}
        className="size-4 rounded-full border border-border-secondary"
      />
      <p className="text-text-secondary">{market}</p>
    </div>

    <p
      className={cn({
        'text-text-muted': value === null,
        'text-[#80C69A]': value && value > 0,
        'text-[#E57070]': value && value < 0,
      })}
    >
      {percentage ? formatPercentage(value) : formatAmount(value)}
    </p>
  </div>
)

const StatsCard = ({
  title,
  query,
  percentage = false,
}: {
  title: string
  query: UseQueryResult<OIRanking, Error>
  percentage?: boolean
}) => (
  <div className="flex-1 rounded-lg border border-border-background p-4">
    <h2 className="mb-4 whitespace-nowrap">{title}</h2>
    <div className="flex flex-col gap-3">
      {Object.entries(query.data || {}).map(([protocol, entry]) => (
        <StatsEntry
          value={percentage ? entry.change_24h : entry.value}
          market={protocol as MarketKeys}
          percentage={percentage}
        />
      ))}
    </div>
  </div>
)

type Props = {
  denom: string
}

const OIStats = ({ denom }: Props) => {
  const highestOIQuery = useOIRankingQuery({
    denom,
    by_24h: false,
    ranking: 'HIGHEST',
    side: 'BOTH',
  })

  const lowestOIQuery = useOIRankingQuery({
    denom,
    by_24h: false,
    ranking: 'LOWEST',
    side: 'BOTH',
  })

  const highestOI24hQuery = useOIRankingQuery({
    denom,
    by_24h: true,
    ranking: 'HIGHEST',
    side: 'BOTH',
  })

  const lowestOI24hQuery = useOIRankingQuery({
    denom,
    by_24h: true,
    ranking: 'LOWEST',
    side: 'BOTH',
  })

  return (
    <div className="flex flex-wrap gap-6">
      <StatsCard title="Highest OI" query={highestOIQuery} />
      <StatsCard title="Lowest OI" query={lowestOIQuery} />
      <StatsCard title="Highest OI 24h change" query={highestOI24hQuery} percentage />
      <StatsCard title="Lowest OI 24h change" query={lowestOI24hQuery} percentage />
    </div>
  )
}

export default OIStats
