import React from 'react'
import { UseQueryResult } from '@tanstack/react-query'

import { Image, Skeleton } from '../../components/ui'

import { cn } from '../../utils'
import { MarketKeys, MARKETS } from '../../constants/markets'
import { formatAmount, formatPercentage } from '../../utils/format'
import useFRRankingQuery, { FRRanking } from './useFRRankingQuery'

const StatsCard = ({
  title,
  query,
  percentage = false,
}: {
  title: string
  query: UseQueryResult<FRRanking, Error>
  percentage?: boolean
  isLoading?: boolean
}) => {
  return (
    <div className="flex-1 rounded-lg border border-border-background p-4">
      <h2 className="mb-4 whitespace-nowrap">{title}</h2>

      <div className="flex h-[116px] flex-col gap-3">
        {query.isLoading
          ? Array(4)
              .fill({})
              .map(() => (
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Skeleton className="size-4 rounded-full border border-border-secondary" />
                    <Skeleton className="h-5 w-20" />
                  </div>

                  <Skeleton className="h-5 w-20" />
                </div>
              ))
          : Object.entries(query.data || {}).map(([protocol, entry]) => {
              const value = percentage ? entry.change_24h : entry.value

              return (
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Image
                      alt=""
                      src={MARKETS[protocol as MarketKeys].image}
                      className="size-4 rounded-full border border-border-secondary"
                    />
                    <p className="text-text-secondary">{protocol}</p>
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
            })}
      </div>
    </div>
  )
}

type Props = {
  denom: string
}

const FRStats = ({ denom }: Props) => {
  const highestFRQuery = useFRRankingQuery({
    denom,
    ranking: 'HIGHEST',
    side: 'BOTH',
  })

  const lowestOIQuery = useFRRankingQuery({
    denom,
    ranking: 'LOWEST',
    side: 'BOTH',
  })

  return (
    <div className="flex w-[20%] flex-col gap-6">
      <StatsCard title="Highest Funding Rate" query={highestFRQuery} />
      <StatsCard title="Lowest Funding Rate" query={lowestOIQuery} />
    </div>
  )
}

export default FRStats
