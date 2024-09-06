'use client'

import React, { useMemo, useState } from 'react'

import { useFRTimeSeriesQuery } from '../../../funding-rate/hooks'
import { useFundingRateByTokensAndProtocols } from '../../hooks'

import {
  Select,
  SelectItem,
  SelectValue,
  SelectContent,
  SelectTrigger,
} from '../../../../components/ui/Select'
import { Image } from '../../../../components/ui'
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

  const { data } = useFundingRateByTokensAndProtocols({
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

  const { data: seriesData } = useMemo(() => {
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
    }
  }, [data])

  return (
    <div>
      <div className="px-4 py-3">
        <div className="flex items-center justify-between p-2">
          <p className="text-text-secondary">Current Funding Rates:</p>
        </div>

        <div className="grid grid-cols-4 grid-rows-3 gap-2 gap-x-5 p-2">
          {data?.map((entry) => (
            <div className="flex items-center justify-between">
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
                  'text-loss-light': entry.value < 0,
                  'text-primary-light': entry.value > 0,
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

        <div className="p-4">
          <FundingRateChart data={seriesData} />
        </div>
      </div>
    </div>
  )
}

export default FundingRates
