import React from "react"
import { Metadata } from "next"

export const metadata: Metadata = {
  title: "Shotgun.fun | Open Interest",
  description: "Open Interest",
  openGraph: {
    title: "Shotgun.fun | Open Interest",
    description: "Open Interest",
  },
}

export default function OpenInterestLayout({ children }: { children: React.ReactNode }) {
  return children
}
