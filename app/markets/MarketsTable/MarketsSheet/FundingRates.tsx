'use client'

import React, { useMemo, useState } from 'react'

import { useFundingRateByTokensAndProtocols } from '../../hooks'

import {
  Select,
  SelectItem,
  SelectValue,
  SelectContent,
  SelectTrigger,
} from '../../../../components/ui/Select'
import Loading from '../../../loading'
import { Image, Skeleton } from '../../../../components/ui'
import FundingRateChart from '../../../funding-rate/FundingRateChart'

import { cn } from '../../../../utils'
import { AggregationType, Tier, tierLabelMap } from '../../../../types'
import { mapSeriesData } from '../../../../utils/timeSeries'
import { formatPercentage } from '../../../../utils/format'
import { ProtocolKeys, PROTOCOLS } from '../../../../constants/markets'
import useFRTimeSeriesByProtocolQuery from '../../../funding-rate/hooks/useFRTimeSeriesByProtocolQuery'
import useFRTimeSeriesByTokenQuery from '../../../funding-rate/hooks/useFRTimeSeriesByTokenQuery'

type Props = {
  aggregateBy: AggregationType
  tokens: string[]
  protocols: ProtocolKeys[]
}
const FundingRates = ({ protocols, tokens, aggregateBy }: Props) => {
  const [tier, setTier] = useState(Tier.WEEK)

  const { data, isLoading } = useFundingRateByTokensAndProtocols({
    protocols,
    tokens,
    aggregateBy,
  })

  const frTimeSeriesByProtocolQuery = useFRTimeSeriesByProtocolQuery({
    protocols,
    token: tokens[0],
    tier,
  })
  const frTimeSeriesByTokenQuery = useFRTimeSeriesByTokenQuery({
    protocol: protocols[0],
    tokens,
    tier,
  })

  const { data: seriesData, isSeriesLoading } = useMemo(() => {
    const dataSelected =
      aggregateBy === 'PROTOCOL' ? frTimeSeriesByProtocolQuery : frTimeSeriesByTokenQuery
    if (!dataSelected.data) return { data: [] }

    return {
      data: dataSelected.data.map((entry) => ({
        series: mapSeriesData(Object.entries(entry?.data?.timeseries || {})),
        name:
          aggregateBy === 'PROTOCOL'
            ? (entry as { protocol?: ProtocolKeys })?.protocol //TODO
            : (entry as { token?: string })?.token, //TODO
      })),
      isSeriesLoading:
        aggregateBy === 'PROTOCOL'
          ? frTimeSeriesByProtocolQuery.isLoading
          : frTimeSeriesByTokenQuery.isLoading,
    }
  }, [aggregateBy, frTimeSeriesByProtocolQuery, frTimeSeriesByTokenQuery])

  return (
    <div>
      <div className="px-4 py-3">
        <div className="flex items-center justify-between p-2">
          <p className="text-text-secondary">Current Funding Rates:</p>
        </div>

        <div className="grid grid-cols-4 grid-rows-3 gap-x-6 gap-y-2 p-2">
          {isLoading
            ? Array(20)
                .fill({})
                .map((_, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Skeleton className="size-4 shrink-0 rounded-full border border-border-secondary" />
                      <Skeleton className="h-5 w-8" />
                    </div>

                    <Skeleton className="h-5 w-16" />
                  </div>
                ))
            : data?.map((entry, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {entry.aggregate_by === 'TOKEN' ? (
                      <>
                        <Image
                          alt=""
                          src={entry.token.image}
                          className="size-4 shrink-0 rounded-full border border-border-secondary"
                        />
                        <p className="text-text-secondary">{entry.token.denom}</p>
                      </>
                    ) : (
                      <>
                        <Image
                          alt=""
                          src={PROTOCOLS[entry.protocol].image}
                          className="size-4 shrink-0 rounded-full border border-border-secondary"
                        />
                        <p className="text-text-secondary">{PROTOCOLS[entry.protocol].name}</p>
                      </>
                    )}
                  </div>

                  <p
                    className={cn({
                      'text-[#E57070]': entry.value < 0,
                      'text-[#80C69A]': entry.value > 0,
                    })}
                  >
                    {formatPercentage(entry.value, { decimals: 4 })}
                  </p>
                </div>
              ))}
        </div>
      </div>

      <div className="flex flex-col gap-6 p-4">
        <div className="flex items-center justify-between p-2">
          <p className="text-text-secondary">Funding Rates History (USD):</p>

          <Select defaultValue={tier} onValueChange={(val) => setTier(val as Tier)}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="Sort By" />
            </SelectTrigger>
            <SelectContent>
              {Object.values(Tier).map((entry) => (
                <SelectItem key={entry} value={entry}>
                  {tierLabelMap[entry]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="grid h-[410px] p-4">
          {isSeriesLoading ? (
            <div className="grid place-content-center">
              <Loading />
            </div>
          ) : (
            <FundingRateChart data={seriesData} />
          )}
        </div>
      </div>
    </div>
  )
}

export default FundingRates
