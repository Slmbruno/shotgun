import React from "react"
import { Metadata } from "next"

import PerpTraderOverview from "./_components/PerpTraderOverview"
import PerpTraderTabs from "./_components/PerpTraderTabs"
import TraderHeader from "./_components/TraderHeader"

import { formatAddress } from "@shotgun/utils/format"

type Props = {
  params: Promise<{ address: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const address = (await params).address

  return {
    title: `Perp Trader ${formatAddress(address)}`,
  }
}

const PerpTraderPage = () => {
  return (
    <div className="flex size-full flex-col lg:gap-6 lg:p-6">
      <TraderHeader />

      <PerpTraderOverview />

      <PerpTraderTabs />
    </div>
  )
}

export default PerpTraderPage
