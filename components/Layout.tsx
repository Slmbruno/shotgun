import React from "react"

import { useIsDesktop } from "../hooks"

import Header from "./Header"

const Layout = ({ children }: { children: React.ReactNode }) => {
  const isDesktop = useIsDesktop()

  return (
    <div className="relative flex min-h-dvh w-screen flex-col">
      <Header />

      <div
        // TODO fix height calculation
        style={{ height: `calc(100dvh - ${isDesktop ? 68 : 48}px)` }}
        className="mt-mobile-header lg:mt-header relative w-full overflow-auto"
      >
        {children}
      </div>
    </div>
  )
}

export default Layout
