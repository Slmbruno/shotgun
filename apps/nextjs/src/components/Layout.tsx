import React from "react"

import { useIsDesktop } from "~/context/ScreenWidthProvider"
import Header from "./Header"

const Layout = ({ children }: { children: React.ReactNode }) => {
  const isDesktop = useIsDesktop()

  return (
    <div className="relative flex min-h-dvh w-screen flex-col bg-[radial-gradient(167%_141%_at_100%_100%,_rgba(92,_124,_237,_0.1)_0%,_rgba(92,_124,_237,0)_100%)]">
      <Header />

      <div
        // TODO fix height calculation
        style={{ height: `calc(100dvh - ${isDesktop ? 64 : 48}px)` }}
        className="relative mt-mobile-header w-full overflow-auto lg:mt-header"
      >
        {children}
      </div>
    </div>
  )
}

export default Layout
