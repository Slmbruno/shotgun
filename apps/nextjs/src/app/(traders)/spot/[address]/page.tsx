import React from "react"
import { Metadata } from "next"

import { formatAddress } from "@shotgun/utils/format"

import SpotTraderPageClient from "./page.client"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ address: string }>
}): Promise<Metadata> {
  const address = (await params).address

  return {
    title: `Spot Trader ${formatAddress(address)}`,
  }
}

const SpotTraderPage = () => {
  return <SpotTraderPageClient />
}

export default SpotTraderPage
