'use client'

import { useMemo } from 'react'
import Head from 'next/head'
import { Search, Share2 } from 'react-feather'
import { parseAsArrayOf, parseAsString, parseAsStringEnum, useQueryStates } from 'nuqs'

import { useFRTimeSeriesQuery } from './hooks'
import {
  Select,
  SelectItem,
  SelectValue,
  SelectContent,
  SelectTrigger,
} from '../../components/ui/Select'
import FRStats from './FRStats'
import Loading from '../loading'
import ExchangesDialog from './ExchangesDialog'
import FundingRateTable from './FundingRateTable'
import FundingRateChart from './FundingRateChart'
import { Button, Input } from '../../components/ui'

import { cn } from '../../utils'
import { mapSeriesData } from '../../utils/timeSeries'
import { ComboboxDemo } from '../open-interest/Combobox'
import { envEnabledProtocols, ProtocolKeys } from '../../constants/markets'
import { ExchangeType, exchangeTypeLabelMap, Tier, tierLabelMap } from '../../types'

type Props = {
  active: boolean
} & React.ButtonHTMLAttributes<HTMLButtonElement>

// TODO
const TabButton = ({ active, children, ...props }: Props) => {
  return (
    <button
      {...props}
      className={cn(
        'rounded-full border border-background-surface1 px-4 py-2',
        active ? 'bg-background-surface1 text-white' : 'bg-background-surface hover:bg-[#34384E]'
      )}
    >
      {children}
    </button>
  )
}

function FundingRate() {
  const [{ token, tier, protocols, primaryTab, secondaryTab }, setParams] = useQueryStates({
    token: parseAsString.withDefault('BTC'),
    primaryTab: parseAsStringEnum(Object.values(ExchangeType)).withDefault(ExchangeType.BOTH),
    secondaryTab: parseAsStringEnum(Object.values(ExchangeType)).withDefault(ExchangeType.BOTH),
    tier: parseAsStringEnum(Object.values(Tier)).withDefault(Tier.TWO_MONTHS),
    protocols: parseAsArrayOf(parseAsStringEnum(Object.values(ProtocolKeys))).withDefault(
      envEnabledProtocols
    ),
  })

  const { data, isLoading } = useFRTimeSeriesQuery({
    protocols,
    token,
    tier,
  })

  const { data: seriesData } = useMemo(() => {
    if (!data)
      return {
        data: [],
      }

    return {
      data: data.map((entry) => ({
        series: mapSeriesData(Object.entries(entry?.data?.data?.timeseries || {})),
        name: entry?.data.protocol,
      })),
    }
  }, [data])

  return (
    <div className="mx-auto flex w-full flex-col px-4 py-10 lg:px-0" style={{ maxWidth: 1330 }}>
      <Head>
        <title>Funding Rate</title>
      </Head>

      <h1 className="mb-8 text-2xl font-semibold">Funding Rate</h1>

      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {Object.values(ExchangeType).map((tab, index) => (
            <TabButton
              key={index}
              active={primaryTab === tab}
              onClick={() => setParams({ primaryTab: tab })}
            >
              {exchangeTypeLabelMap[tab]}
            </TabButton>
          ))}
        </div>

        <div className="flex items-center gap-4">
          <Input
            prefix={<Search size={16} />}
            placeholder="Search for a token"
            inputClassname="placeholder:text-loss-focus"
          />

          <ExchangesDialog setProtocols={(protocols) => setParams({ protocols })} />

          <Button variant="outline" className="grid place-content-center !p-[10px]">
            <Share2 size={16} className="stroke-loss-focus" />
          </Button>
        </div>
      </div>

      <FundingRateTable primaryTab={primaryTab} protocols={protocols} />

      <h1 className="mb-8 mt-10 text-2xl font-semibold">Funding Rate Stats</h1>

      <div className="mb-6 flex items-center justify-between">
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

      <div className="flex gap-6">
        <FRStats denom={token} exchange={secondaryTab} protocols={protocols} />

        <div className="h-full w-[80%] rounded-2xl border border-border-background p-4">
          <div className="flex items-center justify-between">
            <h2 className="mb-6 text-base">Funding Rate History</h2>
            <Select defaultValue={tier} onValueChange={(val) => setParams({ tier: val as Tier })}>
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
