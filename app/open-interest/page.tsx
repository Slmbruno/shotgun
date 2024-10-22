"use client"

import { useMemo } from "react"
import Head from "next/head"
import { parseAsArrayOf, parseAsString, parseAsStringEnum, useQueryStates } from "nuqs"

import { useIsDesktop } from "~/hooks"
import { TabButton } from "../../components/ui"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/Select"
import { allProtocols, ProtocolKeys } from "../../constants/protocols"
import { ExchangeType, exchangeTypeLabelMap, Tier, tierLabelMap } from "../../types"
import { TimeSeriesEntry } from "../../types/timeSeries"
import { mapSeriesData, SeriesMap } from "../../utils/timeSeries"
import Loading from "../loading"
import { ComboboxDemo } from "./components/Combobox"
import OIChart from "./components/OIChart"
import OIStats from "./components/OIStats"
import OpenInterestTable from "./components/OpenInterestTable"
import { useOITimeSeriesQueries } from "./hooks"
import useTokenPriceTimeSeriesQuery from "./hooks/useTokenPriceTimeSeriesQuery"

function OpenInterest() {
  const [{ tier, protocols, secondaryTab, token }, setParams] = useQueryStates({
    token: parseAsString.withDefault("BTC"),
    tier: parseAsStringEnum(Object.values(Tier)).withDefault(Tier.MONTH),
    secondaryTab: parseAsStringEnum(Object.values(ExchangeType)).withDefault(ExchangeType.BOTH),
    protocols: parseAsArrayOf(parseAsStringEnum(Object.values(ProtocolKeys))).withDefault(
      allProtocols
    ),
  })

  const { data, isLoading } = useOITimeSeriesQueries({
    protocols,
    token,
    side: "BOTH",
    tier,
  })

  const isDesktop = useIsDesktop()

  const tokenPriceTimeSeriesQuery = useTokenPriceTimeSeriesQuery({ token, tier })

  const tokenPriceTimeSeries = useMemo(() => {
    return {
      series: mapSeriesData(Object.entries(tokenPriceTimeSeriesQuery.data?.timeseries || {})),
      name: token + " Price",
    }
  }, [tokenPriceTimeSeriesQuery, token])

  const { data: seriesData } = useMemo(() => {
    // TODO: improve
    if (!data) return { data: [], cummulativeData: [] }

    const seriesData: {
      series: SeriesMap
      name: ProtocolKeys | undefined
    }[] = []

    const mapSerieData = (data: TimeSeriesEntry[]): SeriesMap => {
      const seriesData = data.map((entry) => {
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
        series: mapSerieData(Object.entries(entry?.data?.data?.timeseries || {})),
        name: entry?.data.protocol,
      })
    })

    return {
      data: seriesData,
    }
  }, [data])

  return (
    <div className="relative flex w-full flex-col lg:p-5">
      <Head>
        <title>Open Interest</title>
      </Head>

      {isDesktop && <h1 className="text-lg font-semibold lg:mb-6 lg:text-2xl">Open Interest</h1>}

      <OpenInterestTable
        protocols={protocols}
        setProtocols={(protocols) => setParams({ protocols })}
      />

      <h1 className="mb-3 mt-5 px-4 text-lg font-semibold lg:mb-7 lg:mt-14 lg:px-0 lg:text-2xl">
        Stats
      </h1>

      <div className="mb-6 flex items-center justify-between px-4 py-3 lg:px-0 lg:py-0">
        <div className="flex items-center gap-3">
          {Object.values(ExchangeType).map((tab, index) => (
            <TabButton
              secondary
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
        <div className="mb-4 flex justify-between lg:mb-6">
          <h2 className="lg:text-base">Exchange Futures Open Interest (USD)</h2>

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
            <OIChart data={seriesData} tokenPriceSeries={tokenPriceTimeSeries} />
          )}
        </div>
      </div>
    </div>
  )
}

export default OpenInterest
