import React from "react"
import { UseQueryResult } from "@tanstack/react-query"

import { useFRRankingQuery } from "@shotgun/hooks/funding-rate"
import { apiBaseUrl } from "~/hooks/useCurrenciesApi"

import { Image, Skeleton } from "../../../components/ui"

import { PROTOCOLS } from "@shotgun/constants/protocols"
import { ExchangeType } from "@shotgun/types"
import { FRRanking } from "@shotgun/types/funding-rate"
import { ProtocolKeys } from "@shotgun/types/protocols"
import { cn } from "@shotgun/utils"
import { formatPercentage } from "@shotgun/utils/format"

const StatsCard = ({
  title,
  query,
}: {
  title: string
  query: UseQueryResult<FRRanking, Error>
  isLoading?: boolean
}) => {
  return (
    <div className="flex-1 rounded-lg border-border-background p-4 lg:border">
      <h2 className="mb-4 whitespace-nowrap">{title}</h2>

      <div className="flex h-[148px] flex-col gap-3 lg:h-[100px]">
        {query.isLoading
          ? Array(4)
              .fill({})
              .map((_, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Skeleton className="size-4 rounded-full border border-border-secondary" />
                    <Skeleton className="h-5 w-20" />
                  </div>

                  <Skeleton className="h-5 w-20" />
                </div>
              ))
          : Object.entries(query.data ?? {}).map(([protocol, value]) => (
              <div key={protocol} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Image
                    alt=""
                    src={PROTOCOLS[protocol as ProtocolKeys].image}
                    className="size-4 rounded-full border border-border-secondary"
                  />
                  <p className="text-text-secondary">{protocol}</p>
                </div>

                <p
                  className={cn({
                    "text-text-muted": value === null,
                    "text-[#80C69A]": value && value > 0,
                    "text-[#E57070]": value && value < 0,
                  })}
                >
                  {formatPercentage(value, { decimals: 4 })}
                </p>
              </div>
            ))}
      </div>
    </div>
  )
}

type Props = {
  denom: string
  exchange: ExchangeType
  protocols: ProtocolKeys[]
}

const FRStats = ({ denom, exchange, protocols }: Props) => {
  const highestFRQuery = useFRRankingQuery(apiBaseUrl, {
    protocols,
    exchange,
    denom,
    ranking: "HIGHEST",
    limit: 5,
  })

  const lowestFRQuery = useFRRankingQuery(apiBaseUrl, {
    protocols,
    exchange,
    denom,
    ranking: "LOWEST",
    limit: 5,
  })

  return (
    <div className="flex gap-4 lg:w-[20%] lg:flex-col lg:gap-6">
      <StatsCard title="Highest Funding Rate" query={highestFRQuery} />
      <StatsCard title="Lowest Funding Rate" query={lowestFRQuery} />
    </div>
  )
}

export default FRStats
