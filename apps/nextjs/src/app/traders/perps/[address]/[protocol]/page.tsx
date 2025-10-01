import React from "react"
import { Metadata } from "next"

import PerpTraderHeader from "./_components/PerpTraderHeader"
import PerpTraderOverview from "./_components/PerpTraderOverview"
import PerpTraderTabs from "./_components/PerpTraderTabs"

import { PerpsProtocolKeys } from "@shotgun/types/protocols"

type Props = {
  params: Promise<{ protocol: PerpsProtocolKeys }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const protocol = (await params).protocol

  return { title: `Perps Trader ${protocol}` }
}

const PerpTraderPage = () => {
  return (
    <div className="mx-auto flex max-w-[1550px] min-w-0 flex-1 flex-col gap-2 pt-4 lg:gap-0 lg:p-5">
      <PerpTraderHeader />

      <PerpTraderOverview />

      <PerpTraderTabs />
    </div>
  )
}

export default PerpTraderPage
