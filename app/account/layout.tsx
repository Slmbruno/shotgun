import React from "react"

import Sidebar from "./_components/Sidebar"

function AccoutPageLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex size-full max-w-container gap-10 p-6">
      <Sidebar />

      <main className="size-full">{children}</main>
    </div>
  )
}

export default AccoutPageLayout
