import React from "react"
import { Metadata } from "next"

export const metadata: Metadata = {
  title: "Shotgun.fun | Referrals",
  description: "Referrals",
  openGraph: {
    title: "Shotgun.fun | Referrals",
    description: "Referrals",
  },
}

export default function ReferralsLayout({ children }: { children: React.ReactNode }) {
  return children
}
