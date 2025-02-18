import React from "react"

function AccoutPageLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex size-full max-w-container gap-10 overflow-auto p-6">
      {/* <Sidebar /> */}

      <main className="custom-scrollbar size-full">{children}</main>
    </div>
  )
}

export default AccoutPageLayout
