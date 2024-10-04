'use client'

import { useMemo } from 'react'
import Head from 'next/head'
import { parseAsArrayOf, parseAsString, parseAsStringEnum, useQueryStates } from 'nuqs'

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
import OpenInterestTable from './OpenInterestTable'

import { cn } from '../../utils'
import { SeriesMap } from '../../utils/timeSeries'
import { TimeSeriesEntry } from '../../types/timeSeries'
import { allProtocols, ProtocolKeys } from '../../constants/protocols'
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
        'rounded-full border border-background-surface1 px-3 py-1.5 text-xs lg:px-4 lg:py-2 lg:text-sm',
        active ? 'bg-background-surface1 text-white' : 'bg-background-surface hover:bg-[#34384E]'
      )}
    >
      {children}
    </button>
  )
}

function OpenInterest() {
  const [{ tier, protocols, secondaryTab, token }, setParams] = useQueryStates({
    token: parseAsString.withDefault('BTC'),
    tier: parseAsStringEnum(Object.values(Tier)).withDefault(Tier.MONTH),
    secondaryTab: parseAsStringEnum(Object.values(ExchangeType)).withDefault(ExchangeType.BOTH),
    protocols: parseAsArrayOf(parseAsStringEnum(Object.values(ProtocolKeys))).withDefault(
      allProtocols
    ),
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

    const cummulativeData: SeriesMap = []

    console.log(data)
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
      // filter out empty data
      if (Object.keys(entry?.data.data?.timeseries || {}).length === 0) return

      seriesData.push({
        series: mapSeriesData(Object.entries(entry?.data?.data?.timeseries || {})),
        name: entry?.data.protocol,
      })
    })

    return {
      cummulativeData,
      data: seriesData,
    }
  }, [data])

  return (
    <div className="mx-auto flex w-full flex-col lg:py-10" style={{ maxWidth: 1330 }}>
      <Head>
        <title>Open Interest</title>
      </Head>

      <h1 className="p-4 text-lg font-semibold lg:text-2xl">Open Interest</h1>

      <OpenInterestTable
        protocols={protocols}
        setProtocols={(protocols) => setParams({ protocols })}
      />

      <h1 className="mb-3 mt-5 px-4 text-lg font-semibold lg:mb-8 lg:mt-10 lg:px-0 lg:text-2xl">
        Stats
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

      <OIStats denom={token} exchange={secondaryTab} protocols={protocols} />

      <div className="rounded-2xl border-border-background p-4 lg:mt-8 lg:border">
        <div className="flex items-center justify-between">
          <h2 className="mb-6 text-base">Exchange Futures Open Interest (USD)</h2>
          <Select defaultValue={tier} onValueChange={(val) => setParams({ tier: val as Tier })}>
            <SelectTrigger className="lg:w-[150px]">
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
