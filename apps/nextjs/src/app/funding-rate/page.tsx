"use client"

import { useMemo, useState } from "react"
import Head from "next/head"
import { parseAsArrayOf, parseAsString, parseAsStringEnum, useQueryStates } from "nuqs"

import { useIsDesktop } from "../../hooks"
import useTokenPriceTimeSeriesQuery from "../open-interest/hooks/useTokenPriceTimeSeriesQuery"
import { useFRTimeSeriesByProtocolQuery } from "./hooks"

import { Slider, TabButton } from "../../components/ui"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/Select"
import { ComboboxDemo } from "../open-interest/components/Combobox"
import FRStats from "./components/FRStats"
import FundingRateChart from "./components/FundingRateChart"
import FundingRateTable from "./components/FundingRateTable"
import Heatmap from "./components/Heatmap"
import Loader from "~/components/Loader"

import { ExchangeType, exchangeTypeLabelMap, Tier, tierLabelMap } from "@shotgun/types"
import { mapSeriesData } from "@shotgun/utils/timeSeries"

import { allProtocols, ProtocolKeys } from "../../constants/protocols"

const daysArray = [1, 7, 14, 30, 90, 180, 360] as const
type Days = (typeof daysArray)[number]

function FundingRate() {
  const [days, setDays] = useState<Days>(30)
  const [sliderValue, setSliderValue] = useState(150)

  const [{ token, tier, protocols, secondaryTab }, setParams] = useQueryStates({
    token: parseAsString.withDefault("BTC"),
    tier: parseAsStringEnum(Object.values(Tier)).withDefault(Tier.MONTH),
    secondaryTab: parseAsStringEnum(Object.values(ExchangeType)).withDefault(ExchangeType.BOTH),
    protocols: parseAsArrayOf(parseAsStringEnum(Object.values(ProtocolKeys))).withDefault(
      allProtocols
    ),
  })

  const tokenPriceTimeSeriesQuery = useTokenPriceTimeSeriesQuery({ token, tier })

  const frTimeSeriesQuery = useFRTimeSeriesByProtocolQuery({ tier, token, protocols })
  console.log(frTimeSeriesQuery.data)
  const seriesData = useMemo(() => {
    const filteredData = frTimeSeriesQuery.data.filter(
      (entry) => Object.keys(entry.data?.timeseries ?? {}).length > 0
    )

    return filteredData.map((entry) => ({
      name: entry.name,
      series: mapSeriesData(entry.data?.timeseries ?? {}),
    }))
  }, [frTimeSeriesQuery.data])

  const tokenPriceTimeSeries = useMemo(() => {
    return {
      data: mapSeriesData(tokenPriceTimeSeriesQuery.data?.timeseries ?? {}),
      name: token + " Price",
    }
  }, [tokenPriceTimeSeriesQuery, token])

  const isDesktop = useIsDesktop()

  return (
    <div className="relative flex w-full flex-col lg:p-5">
      <Head>
        <title>Funding Rate</title>
      </Head>
      <div className="flex items-center justify-between">
        <h1 className="hidden text-lg font-semibold lg:mb-6 lg:block lg:text-2xl">Funding Rate</h1>

        <div className="flex gap-5">
          <div className="mb-3 w-fit">
            <p className="mb-1">Color Slider</p>
            <Slider
              defaultValue={[150]}
              min={50}
              max={200}
              step={1}
              onValueChange={(val) => setSliderValue(val[0] ?? 0)}
            />
            {sliderValue}
          </div>

          <Select defaultValue="Open Interest">
            <SelectTrigger className="lg:w-[150px]">
              <SelectValue placeholder="Sort By" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Open Interest">Open Interest</SelectItem>
              <SelectItem value="Market Cap">Market Cap</SelectItem>
            </SelectContent>
          </Select>

          <Select
            defaultValue={days.toString()}
            onValueChange={(val) => setDays(Number(val) as Days)}
          >
            <SelectTrigger className="lg:w-[150px]">
              <SelectValue placeholder="Sort By" />
            </SelectTrigger>
            <SelectContent>
              {daysArray.map((value) => (
                <SelectItem key={value} value={value.toString()}>
                  {value}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <Heatmap days={days} sliderValue={sliderValue} />

      <FundingRateTable
        protocols={protocols}
        setProtocols={(protocols) => setParams({ protocols })}
      />

      <h1 className="mb-3 mt-5 px-4 text-lg font-semibold lg:mb-7 lg:mt-14 lg:px-0 lg:text-2xl">
        Funding Rate Stats
      </h1>

      <div className="flex items-center justify-between px-4 lg:mb-6 lg:px-0">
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

      {!isDesktop && <FRStats denom={token} exchange={secondaryTab} protocols={protocols} />}

      <div className="flex gap-6">
        {isDesktop && <FRStats denom={token} exchange={secondaryTab} protocols={protocols} />}

        <div className="flex h-full w-full flex-col gap-4 rounded-2xl border-border-background p-4 lg:w-[80%] lg:gap-6 lg:border">
          <div className="flex items-center justify-between">
            <h2 className="text-base">Funding Rate History</h2>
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

          <div className="grid h-[360px]">
            {frTimeSeriesQuery.isLoading ? (
              <div className="grid place-content-center">
                <Loader />
              </div>
            ) : (
              <FundingRateChart data={seriesData} tokenPriceSeries={tokenPriceTimeSeries} />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default FundingRate
