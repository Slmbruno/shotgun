"use client"

import Head from "next/head"
import { parseAsArrayOf, parseAsString, parseAsStringEnum, useQueryStates } from "nuqs"

import OIChart from "./_components/OIChart"
import OIStats from "./_components/OIStats"
import OpenInterestTable from "./_components/OpenInterestTable"

import { allProtocols } from "@shotgun/constants/protocols"
import { ProtocolKeys } from "@shotgun/types/protocols"

function OpenInterest() {
  const [{ protocols, token }, setParams] = useQueryStates({
    token: parseAsString.withDefault("BTC"),
    protocols: parseAsArrayOf(parseAsStringEnum(Object.values(ProtocolKeys))).withDefault(
      allProtocols
    ),
  })

  return (
    <div className="relative flex w-full flex-col lg:p-5">
      <Head>
        <title>Open Interest</title>
      </Head>

      <OpenInterestTable
        protocols={protocols}
        setProtocols={(protocols) => setParams({ protocols })}
      />

      <OIStats denom={token} protocols={protocols} />

      <OIChart token={token} protocols={protocols} />
    </div>
  )
}

export default OpenInterest
