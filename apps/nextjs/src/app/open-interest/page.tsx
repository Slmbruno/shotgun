"use client"

import Head from "next/head"
import { Filter } from "lucide-react"
import { parseAsArrayOf, parseAsString, parseAsStringEnum, useQueryStates } from "nuqs"

import { OIStats } from "./_components"
import OIChart from "./_components/OIChart"
import OpenInterestTable from "./_components/OpenInterestTable"
import { Button, TabButton } from "~/components/ui"

import { allProtocols } from "@shotgun/constants/protocols"
import { ExchangeType, exchangeTypeLabelMap } from "@shotgun/types"
import { ProtocolKeys } from "@shotgun/types/protocols"

function OpenInterest() {
  const [{ protocols, token, primaryTab }, setParams] = useQueryStates({
    token: parseAsString.withDefault("BTC"),
    protocols: parseAsArrayOf(parseAsStringEnum(Object.values(ProtocolKeys))).withDefault(
      allProtocols
    ),
    primaryTab: parseAsStringEnum(Object.values(ExchangeType)).withDefault(ExchangeType.BOTH), //TODO: DUPLICATED
  })

  return (
    <div className="relative flex w-full flex-col lg:p-5">
      <Head>
        <title>Open Interest</title>
      </Head>

      <h1 className="hidden text-lg font-semibold lg:mb-7 lg:block lg:text-2xl">Open Interest</h1>

      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {Object.values(ExchangeType).map((tab, index) => (
            <TabButton
              secondary
              key={index}
              active={primaryTab === tab}
              onClick={() => setParams({ primaryTab: tab })}
            >
              {exchangeTypeLabelMap[tab]}
            </TabButton>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <Button size="icon" variant="outline">
            <Filter size={16} className="stroke-muted-foreground" />
          </Button>
        </div>
      </div>

      <div className="mb-10 flex gap-2">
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
