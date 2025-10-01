"use client"

import React from "react"
import { useParams } from "next/navigation"

import SpotTraderHeader from "./_components/SpotTraderHeader"
import SpotTraderOverview from "./_components/SpotTraderOverview"
import SpotTraderTabs from "./_components/SpotTraderTabs"

const SpotTraderPageClient = () => {
  const { address } = useParams<{ address: string }>()

  return (
    <div className="mx-auto flex max-w-[1550px] min-w-0 flex-1 flex-col gap-2 pt-4 lg:gap-0 lg:p-5">
      <SpotTraderHeader />

      <SpotTraderOverview />

      <SpotTraderTabs walletAddresses={[address]} />
    </div>
  )
}

export default SpotTraderPageClient
