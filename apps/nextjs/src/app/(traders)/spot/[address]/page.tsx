import React from "react"
import { Metadata } from "next"

import SpotTraderHeader from "./_components/SpotTraderHeader"
import SpotTraderOverview from "./_components/SpotTraderOverview"
import SpotTraderTabs from "./_components/SpotTraderTabs"
import { TableWrapper } from "~/components/ui/Table"

import { formatAddress } from "@shotgun/utils/format"

type Props = {
  params: Promise<{ address: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const address = (await params).address

  return {
    title: `Spot Trader ${formatAddress(address)}`,
  }
}

const SpotTraderPage = () => {
  return (
    <div className="flex size-full flex-col gap-2 pt-4 lg:gap-0 lg:p-5">
      <SpotTraderHeader />

      <SpotTraderOverview />

      <TableWrapper>
        <SpotTraderTabs />
      </TableWrapper>
    </div>
  )
}

export default SpotTraderPage
