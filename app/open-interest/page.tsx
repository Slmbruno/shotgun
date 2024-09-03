'use client'

import { useMemo } from 'react'
import Head from 'next/head'
import { Settings } from 'lucide-react'
import { Search, Share2 } from 'react-feather'
import { parseAsArrayOf, parseAsString, parseAsStringEnum, useQueryStates } from 'nuqs'

import { useIsDesktop } from '../../hooks'
import { useOITimeSeriesQueries } from './hooks'

import {
  Select,
  SelectItem,
  SelectValue,
  SelectContent,
  SelectTrigger,
} from '../../components/ui/Select'
import OIChart from './OIChart'
import OIStats from './OIStats'
import Loading from '../loading'
import { ComboboxDemo } from './Combobox'
import { Button, Input } from '../../components/ui'
import OpenInterestTable from './OpenInterestTable'
import ExchangesDialog from '../funding-rate/ExchangesDialog'

import { cn } from '../../utils'
import { SeriesMap } from '../../utils/timeSeries'
import { TimeSeriesEntry } from '../../types/timeSeries'
import { envEnabledProtocols, ProtocolKeys } from '../../constants/markets'
import { ExchangeType, exchangeTypeLabelMap, Tier, tierLabelMap } from '../../types'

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
        active ? 'bg-background-surface1 text-white' : 'bg-background-surface hover:bg-[#34384E]'
      )}
    >
      {children}
    </button>
  )
}

function OpenInterest() {
  const isDesktop = useIsDesktop()

  const [{ tier, protocols, primaryTab, secondaryTab, token }, setParams] = useQueryStates({
    tier: parseAsStringEnum(Object.values(Tier)).withDefault(Tier.TWO_MONTHS),
    protocols: parseAsArrayOf(parseAsStringEnum(Object.values(ProtocolKeys))).withDefault(
      envEnabledProtocols
    ),
    primaryTab: parseAsStringEnum(Object.values(ExchangeType)).withDefault(ExchangeType.BOTH),
    secondaryTab: parseAsStringEnum(Object.values(ExchangeType)).withDefault(ExchangeType.BOTH),
    token: parseAsString.withDefault('BTC'), //TODO : repeated
  })

  const { data, isLoading } = useOITimeSeriesQueries({
    protocols,
    token,
    side: 'BOTH',
    tier,
  })

  const { data: seriesData, cummulativeData } = useMemo(() => {
    // TODO: improve
    if (!data) return { data: [], cummulativeData: [] }

    const seriesData: {
      series: SeriesMap
      name: ProtocolKeys | undefined
    }[] = []

    let cummulativeData: SeriesMap = []

    const mapSeriesData = (data: TimeSeriesEntry[]): SeriesMap => {
      const seriesData = data.map((entry, index) => {
        cummulativeData[index] = {
          x: new Date(Number(entry[0]) * 1000).getTime(),
          y: Number(cummulativeData[index] ? cummulativeData[index].y : 0) + Number(entry[1]),
        }

        return {
          x: new Date(Number(entry[0]) * 1000).getTime(),
          y: entry[1],
        }
      })

      return seriesData
    }

    data.forEach((entry) => {
      seriesData.push({
        series: mapSeriesData(Object.entries(entry?.data?.timeseries || {})),
        name: entry?.protocol,
      })
    })

    return {
      cummulativeData,
      data: seriesData,
    }
  }, [data])

  return (
    <div className="mx-auto flex w-full flex-col px-4 py-10 lg:px-0" style={{ maxWidth: 1330 }}>
      <Head>
        <title>Open Interest</title>
      </Head>

      <h1 className="mb-8 text-2xl font-semibold">Open Interest</h1>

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
          {isDesktop ? (
            <>
              <Input
                prefix={<Search size={16} />}
                placeholder="Search for a token"
                inputClassname="placeholder:text-loss-focus"
              />

              <ExchangesDialog setProtocols={(protocols) => setParams({ protocols })} />

              <Button variant="outline" className="grid place-content-center !p-[10px]">
                <Share2 size={16} className="stroke-loss-focus" />
              </Button>
            </>
          ) : (
            <>
              <Button variant="outline" className="grid place-content-center !p-[10px]">
                <Search size={16} />
              </Button>

              <Button variant="outline" className="grid place-content-center !p-[10px]">
                <Settings size={16} />
              </Button>
            </>
          )}
        </div>
      </div>

      <OpenInterestTable primaryTab={primaryTab} protocols={protocols} />

      <h1 className="mb-8 mt-10 text-2xl font-semibold">Stats</h1>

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

        {isDesktop ? (
          <ComboboxDemo />
        ) : (
          <button className="rounded-lg border border-border p-2">
            <Search size={16} />
          </button>
        )}
      </div>

      <OIStats denom={token} exchange={secondaryTab} protocols={protocols} />

      <div className="mt-8 rounded-2xl border border-border-background p-4">
        <div className="flex items-center justify-between">
          <h2 className="mb-6 text-base">Exchange Futures Open Interest (USD)</h2>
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
            <OIChart data={seriesData} cummulativeData={cummulativeData} />
          )}
        </div>
      </div>
    </div>
  )
}

export default OpenInterest
