import React from "react"

import Sidebar from "./_components/Sidebar"

function AccoutPageLayout({ children }: { children: React.ReactNode }) {
  return (
    <div>
      <div className="mx-auto flex size-full max-w-container gap-10 overflow-auto p-6">
        <Sidebar />

        <main className="custom-scrollbar ml-sidebar size-full">{children}</main>
      </div>
    </div>
  )
}

export default AccoutPageLayout
