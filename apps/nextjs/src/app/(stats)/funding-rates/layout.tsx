import React from "react"
import { Metadata } from "next"

export const metadata: Metadata = {
  title: "Shotgun.fun | Funding Rates",
  description: "Funding Rates",
  openGraph: {
    title: "Shotgun.fun | Funding Rates",
    description: "Funding Rates",
  },
}

export default function FundingRateLayout({ children }: { children: React.ReactNode }) {
  return children
}
