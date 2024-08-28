'use client'

import { useMemo, useState } from 'react'
import Head from 'next/head'
import { Search, Share2 } from 'react-feather'
import { parseAsString, parseAsStringEnum, useQueryState } from 'nuqs'

import useFRTimeSeriesQuery from './useFRTimeSeriesQuery'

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
import { Button, Input } from '../../components/ui'
import FundingRateChart from '../markets/MarketsTable/MarketsSheet/FundingRateChart'

import { cn } from '../../utils'
import { Tier, tierLabelMap } from '../../types'
import { ComboboxDemo } from '../open-interest/Combobox'
import { mapTimeSeriesData } from '../../utils/timeSeries'
import { envEnabledProtocols, MarketKeys, MARKETS } from '../../constants/markets'

type Props = {
  active: boolean
} & React.ButtonHTMLAttributes<HTMLButtonElement>

const TabButton = ({ active, children, ...props }: Props) => {
  return (
    <button
      {...props}
      className={cn(
        'rounded-full border border-background-surface1 px-4 py-2',
        active
          ? 'bg-background-surface1 text-white'
          : 'bg-background-surface text-text-secondary hover:bg-[#34384E]'
      )}
    >
      {children}
    </button>
  )
}

const tabs = ['All', 'DEXes', 'CEXes'] as const
type Tab = (typeof tabs)[number]

function OpenInterest() {
  const [primaryTab, setPrimaryTab] = useState<Tab>('All')
  const [secondaryTab, setSecondaryTab] = useState<Tab>('All')
  const [selectedProtocols, setSelectedProtocols] = useState(envEnabledProtocols)

  const [denom] = useQueryState('token', parseAsString.withDefault('BTC')) //TODO : repeated
  const [setting, setSetting] = useQueryState('setting', parseAsString.withDefault('Current Time'))
  const [tier, setTier] = useQueryState(
    'tier',
    parseAsStringEnum(Object.values(Tier)).withDefault(Tier.TWO_MONTHS)
  )

  const { data, isLoading } = useFRTimeSeriesQuery({
    protocol: MarketKeys.KWENTA,
    token: denom,
    tier,
  })

  const { timeSeriesData } = useMemo(() => {
    if (!data || isLoading) return { timeSeriesData: [] }

    return {
      timeSeriesData: mapTimeSeriesData(Object.entries(data.timeseries)),
    }
  }, [data, isLoading])

  return (
    <div className="mx-auto flex w-full flex-col px-4 py-10 lg:px-0" style={{ maxWidth: 1330 }}>
      <Head>
        <title>Funding Rate</title>
      </Head>

      <h1 className="mb-8 text-2xl font-semibold">Funding Rate</h1>

      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {tabs.map((tab, index) => (
            <TabButton key={index} active={primaryTab === tab} onClick={() => setPrimaryTab(tab)}>
              {tab}
            </TabButton>
          ))}
        </div>

        <div className="flex items-center gap-4">
          <Input prefix={<Search size={16} />} placeholder="Search for a token" />

          <Select defaultValue={setting} onValueChange={(val) => setSetting(val)}>
            <SelectTrigger className="w-[150px] text-loss-focus">
              <SelectValue placeholder="Sort By" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Current Time">Current Time</SelectItem>
            </SelectContent>
          </Select>

          <ExchangesDialog
            items={envEnabledProtocols.map((key) => MARKETS[key])}
            itemsState={[selectedProtocols, setSelectedProtocols]}
          />

          <Button variant="outline" className="grid place-content-center !p-[10px]">
            <Share2 size={16} className="stroke-loss-focus" />
          </Button>
        </div>
      </div>

      <FundingRateTable />

      <h1 className="mb-8 mt-10 text-2xl font-semibold">Funding Rate Stats</h1>

      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {tabs.map((tab, index) => (
            <TabButton
              key={index}
              active={secondaryTab === tab}
              onClick={() => setSecondaryTab(tab)}
            >
              {tab}
            </TabButton>
          ))}
        </div>

        <ComboboxDemo />
      </div>

      <div className="flex gap-6">
        <FRStats denom={denom} />

        <div className="h-full w-[80%] rounded-2xl border border-border-background p-4">
          <div className="flex items-center justify-between">
            <h2 className="mb-6 text-base">Exchange Futures Open Interest (USD)</h2>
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

          <div className="grid h-80">
            {isLoading ? (
              <div className="grid place-content-center">
                <Loading />
              </div>
            ) : (
              <FundingRateChart data={timeSeriesData} />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default OpenInterest
