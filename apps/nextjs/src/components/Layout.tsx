import React from "react"

import Header from "./Header"

const Layout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="relative flex min-h-dvh w-screen flex-col bg-[linear-gradient(0deg,_#0F1321,_#0F1321),_radial-gradient(100%_154.7%_at_100%_100%,_rgba(92,_124,_237,_0.1)_0%,_rgba(92,_124,_237,0)_100%)]">
      <Header />

      <div className="relative mt-mobile-header h-[calc(100vh-theme(spacing.mobile-header))] w-full overflow-auto lg:mt-header lg:h-[calc(100vh-theme(spacing.header))]">
        {children}
      </div>
    </div>
  )
}

export default Layout
