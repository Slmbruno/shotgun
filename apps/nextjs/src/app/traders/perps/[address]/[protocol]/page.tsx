import { Metadata } from "next"

import { PerpsProtocolKeys } from "@shotgun/types/protocols"

import PerpTraderPageClient from "./page.client"

type Props = {
  params: Promise<{ protocol: PerpsProtocolKeys }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const protocol = (await params).protocol

  return { title: `Perps Trader ${protocol}` }
}

const PerpTraderPage = () => {
  return <PerpTraderPageClient />
}

export default PerpTraderPage
