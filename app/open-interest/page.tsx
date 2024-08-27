'use client'

import { useMemo, useState } from 'react'
import Head from 'next/head'
import { Settings } from 'lucide-react'
import { Search, Share2 } from 'react-feather'
import { parseAsString, parseAsStringEnum, useQueryState } from 'nuqs'

import { useIsDesktop, useMarketTokens } from '../../hooks'

import {
  Select,
  SelectItem,
  SelectValue,
  SelectContent,
  SelectTrigger,
} from '../../components/ui/Select'
import OpenInterestTable from './OpenInterestTable'
import ExchangesDialog from '../funding-rate/ExchangesDialog'
import { Button, Image, Input } from '../../components/ui'

import { cn } from '../../utils'
import { Tier, tierLabelMap } from '../../types'
import { formatPercentage } from '../../utils/format'
import { envEnabledProtocols, MarketKeys, MARKETS } from '../../constants/markets'
import OIChart from './OIChart'
import useOITimeSeriesQuery from './useOITimeSeriesQuery'
import { mapTimeSeriesData } from '../../utils/timeSeries'
import Loading from '../loading'

type Props = {
  active: boolean
} & React.ButtonHTMLAttributes<HTMLButtonElement>

//TODO: DUPLICATED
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

const StatsEntry = ({ value, market }: { value: number; market: string }) => (
  <div className="flex items-center justify-between">
    <div className="flex items-center gap-2">
      <Image alt="" src="" className="size-4 rounded-full border" />
      <p className="text-loss-focus">{market}</p>
    </div>

    <p className={cn(value > 0 ? 'text-[#80C69A]' : 'text-[#E57070]')}>{formatPercentage(value)}</p>
  </div>
)

const StatsCard = ({ title }: { title: string }) => (
  <div className="flex-1 rounded-lg border border-border-background p-4">
    <h2 className="mb-4 whitespace-nowrap">{title}</h2>
    <div className="flex flex-col gap-3">
      <StatsEntry value={-0.123} market="Binance" />
      <StatsEntry value={0.123} market="Binance" />
      <StatsEntry value={-0.123} market="Binance" />
      <StatsEntry value={-0.123} market="Binance" />
    </div>
  </div>
)

const tabs = ['All', 'DEXes', 'CEXes'] as const
type Tab = (typeof tabs)[number]

function OpenInterest() {
  const [primaryTab, setPrimaryTab] = useState<Tab>('All')
  const [secondaryTab, setSecondaryTab] = useState<Tab>('All')
  const [selectedProtocols, setSelectedProtocols] = useState<MarketKeys[]>([])

  const [tier, setTier] = useQueryState(
    'tier',
    parseAsStringEnum(Object.values(Tier)).withDefault(Tier.TWO_MONTHS)
  )

  const { data: tokensData } = useMarketTokens()

  const [setting, setSetting] = useQueryState('setting', parseAsString.withDefault('Current Time'))

  const isDesktop = useIsDesktop()

  const { data, isLoading } = useOITimeSeriesQuery({
    protocol: MarketKeys.GMX,
    pair: 'ARBITRUM_address_0x82af49447d8a07e3bd95bd0d56f35241523fbab1',
    side: 'BOTH',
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
        <title>Open Interest</title>
      </Head>

      <h1 className="mb-8 text-2xl font-semibold">Open Interest</h1>

      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {tabs.map((tab, index) => (
            <TabButton key={index} active={primaryTab === tab} onClick={() => setPrimaryTab(tab)}>
              {tab}
            </TabButton>
          ))}
        </div>

        <div className="flex items-center gap-4">
          {isDesktop ? (
            <>
              <Input prefix={<Search size={16} />} placeholder="Search for a token" />

              <Select defaultValue={setting} onValueChange={(val) => setSetting(val)}>
                <SelectTrigger className="w-[150px]">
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

              <Button variant="clear" className="grid place-content-center !p-[10px]">
                <Share2 size={16} />
              </Button>
            </>
          ) : (
            <>
              <Button variant="clear" className="grid place-content-center !p-[10px]">
                <Search size={16} />
              </Button>

              <Button variant="clear" className="grid place-content-center !p-[10px]">
                <Settings size={16} />
              </Button>
            </>
          )}
        </div>
      </div>

      <OpenInterestTable />

      <h1 className="mb-8 mt-10 text-2xl font-semibold text-loss-focus">Open Interest Stats</h1>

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

        {isDesktop ? (
          <Input prefix={<Search size={16} />} placeholder="Search for a token" />
        ) : (
          <button className="rounded-lg border border-border p-2">
            <Search size={16} />
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-6 text-loss-focus">
        <StatsCard title="Highest OI" />
        <StatsCard title="Lowest OI" />
        <StatsCard title="Highest OI 24h change" />
        <StatsCard title="Lowest OI 24h change" />
      </div>

      <div className="mt-8 rounded-2xl border border-border-background p-4">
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
            <OIChart data={timeSeriesData} />
          )}
        </div>
      </div>
    </div>
  )
}

export default OpenInterest
