import React from "react"

import Header from "~/components/Header"

export default function ReferralsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex h-svh w-svw flex-col px-3 py-4 lg:p-12">
      <Header />
      {children}
    </div>
  )
}
