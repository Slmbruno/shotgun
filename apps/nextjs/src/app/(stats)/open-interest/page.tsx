"use client"

import { parseAsArrayOf, parseAsString, parseAsStringEnum, useQueryStates } from "nuqs"

import { OIStats } from "./_components"
import OIChart from "./_components/OIChart"
import OpenInterestTable from "./_components/OpenInterestTable"
import { TabButton } from "~/components/ui"

import { allProtocols } from "@shotgun/constants/protocols"
import { ExchangeType, exchangeTypeLabelMap } from "@shotgun/types"
import { PerpsProtocolKeys } from "@shotgun/types/protocols"

function OpenInterest() {
  const [{ protocols, token, exchange }, setParams] = useQueryStates({
    token: parseAsString.withDefault("BTC"),
    protocols: parseAsArrayOf(parseAsStringEnum(Object.values(PerpsProtocolKeys))).withDefault(
      allProtocols
    ),
    exchange: parseAsStringEnum(Object.values(ExchangeType)).withDefault(ExchangeType.BOTH), //TODO: DUPLICATED
  })

  return (
    <div className="relative flex w-full flex-col px-2 py-3 lg:p-5">
      <h1 className="mb-4 px-2 text-lg font-semibold lg:mb-7 lg:px-0 lg:text-2xl">Open Interest</h1>

      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {Object.values(ExchangeType).map((tab, index) => (
            <TabButton
              secondary
              key={index}
              active={exchange === tab}
              onClick={() => setParams({ exchange: tab })}
            >
              {exchangeTypeLabelMap[tab]}
            </TabButton>
          ))}
        </div>
      </div>

      <div className="mb-8 flex flex-col gap-2 lg:flex-row">
        <OIStats denom={token} protocols={protocols} />
        <OIChart token={token} protocols={protocols} />
      </div>

      <OpenInterestTable
        protocols={protocols}
        setProtocols={(protocols) => setParams({ protocols })}
      />
    </div>
  )
}

export default OpenInterest
