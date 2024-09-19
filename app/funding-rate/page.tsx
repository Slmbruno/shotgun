'use client'

import { useMemo } from 'react'
import Head from 'next/head'
import { parseAsArrayOf, parseAsString, parseAsStringEnum, useQueryStates } from 'nuqs'

import { useFRTimeSeriesByProtocolQuery } from './hooks'

import {
  Select,
  SelectItem,
  SelectValue,
  SelectContent,
  SelectTrigger,
} from '../../components/ui/Select'
import FRStats from './FRStats'
import Loading from '../loading'
import FundingRateTable from './FundingRateTable'
import FundingRateChart from './FundingRateChart'

import { cn } from '../../utils'
import { mapSeriesData } from '../../utils/timeSeries'
import { ComboboxDemo } from '../open-interest/Combobox'
import { envEnabledProtocols, ProtocolKeys } from '../../constants/protocols'
import { ExchangeType, exchangeTypeLabelMap, Tier, tierLabelMap } from '../../types'
import { useIsDesktop } from '../../hooks'

type Props = {
  active: boolean
} & React.ButtonHTMLAttributes<HTMLButtonElement>

//TODO: DUPLICATED
const TabButton = ({ active, children, ...props }: Props) => {
  return (
    <button
      {...props}
      className={cn(
        'rounded-full border border-background-surface1 px-3 py-1.5 text-xs lg:px-4 lg:py-2 lg:text-sm',
        active ? 'bg-background-surface1 text-white' : 'bg-background-surface hover:bg-[#34384E]'
      )}
    >
      {children}
    </button>
  )
}

function FundingRate() {
  const [{ token, tier, protocols, secondaryTab }, setParams] = useQueryStates({
    token: parseAsString.withDefault('BTC'),
    secondaryTab: parseAsStringEnum(Object.values(ExchangeType)).withDefault(ExchangeType.BOTH),
    tier: parseAsStringEnum(Object.values(Tier)).withDefault(Tier.TWO_MONTHS),
    protocols: parseAsArrayOf(parseAsStringEnum(Object.values(ProtocolKeys))).withDefault(
      envEnabledProtocols
    ),
  })

  const { data, isLoading } = useFRTimeSeriesByProtocolQuery({
    tier,
    token,
    protocols,
  })

  const { data: seriesData } = useMemo(
    () => ({
      data: data.map((entry) => ({
        name: entry.name,
        series: mapSeriesData(Object.entries(entry.data?.timeseries || {})),
      })),
    }),
    [data]
  )

  const isDesktop = useIsDesktop()

  return (
    <div className="mx-auto flex w-full flex-col lg:py-10" style={{ maxWidth: 1330 }}>
      <Head>
        <title>Funding Rate</title>
      </Head>

      <h1 className="p-4 text-lg font-semibold lg:text-2xl">Funding Rate</h1>

      <FundingRateTable
        protocols={protocols}
        setProtocols={(protocols) => setParams({ protocols })}
      />

      <h1 className="mb-3 mt-5 px-4 text-lg font-semibold lg:mb-8 lg:mt-10 lg:px-0 lg:text-2xl">
        Funding Rate Stats
      </h1>

      <div className="mb-6 flex items-center justify-between p-4">
        <div className="flex items-center gap-3">
          {Object.values(ExchangeType).map((tab, index) => (
            <TabButton
              key={index}
              active={secondaryTab === tab}
              onClick={() => setParams({ secondaryTab: tab })}
            >
              {exchangeTypeLabelMap[tab]}
            </TabButton>
          ))}
        </div>

        <ComboboxDemo />
      </div>

      {!isDesktop && <FRStats denom={token} exchange={secondaryTab} protocols={protocols} />}

      <div className="flex gap-6">
        {isDesktop && <FRStats denom={token} exchange={secondaryTab} protocols={protocols} />}

        <div className="h-full rounded-2xl border-border-background p-4 lg:w-[80%] lg:border">
          <div className="flex items-center justify-between">
            <h2 className="mb-6 text-base">Funding Rate History</h2>
            <Select defaultValue={tier} onValueChange={(val) => setParams({ tier: val as Tier })}>
              <SelectTrigger className="w-[80px] lg:w-[150px]">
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

          <div className="grid h-80">
            {isLoading ? (
              <div className="grid place-content-center">
                <Loading />
              </div>
            ) : (
              <FundingRateChart data={seriesData} />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default FundingRate
