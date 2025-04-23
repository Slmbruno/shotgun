import React from "react"
import { Metadata } from "next"

import PerpTraderHeader from "./_components/PerpTraderHeader"
import PerpTraderOverview from "./_components/PerpTraderOverview"
import PerpTraderTabs from "./_components/PerpTraderTabs"
import { TableWrapper } from "~/components/ui/Table"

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
    <div className="mt-4 flex size-full flex-col gap-4 lg:mt-0 lg:gap-0 lg:p-5">
      <PerpTraderHeader />

      <PerpTraderOverview />

      <TableWrapper>
        <PerpTraderTabs />
      </TableWrapper>
    </div>
  )
}

export default PerpTraderPage
