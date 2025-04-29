import React from "react"
import { Metadata } from "next"

import PerpTraderHeader from "./_components/PerpTraderHeader"
import PerpTraderOverview from "./_components/PerpTraderOverview"
import PerpTraderTabs from "./_components/PerpTraderTabs"

import { formatAddress } from "@shotgun/utils/format"

type Props = {
  params: Promise<{ address: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const address = (await params).address

  return { title: `Perps Trader ${formatAddress(address)}` }
}

const PerpTraderPage = () => {
  return (
    <div className="flex size-full flex-col gap-2 pt-4 lg:gap-0 lg:p-5">
      <PerpTraderHeader />

      <PerpTraderOverview />

      <PerpTraderTabs />
    </div>
  )
}

export default PerpTraderPage
