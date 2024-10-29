import React from "react"

import { useIsDesktop } from "../hooks"

import { HEADER_HEIGHT, MOBILE_HEADER_HEIGHT } from "../constants"
import Header from "./Header"

const Layout = ({ children }: { children: React.ReactNode }) => {
  const isDesktop = useIsDesktop()

  return (
    <div className="relative flex min-h-dvh w-screen flex-col">
      <Header />

      <div
        className="relative w-full overflow-auto"
        style={{
          height: `calc(100dvh - ${isDesktop ? HEADER_HEIGHT : MOBILE_HEADER_HEIGHT}px)`,
          marginTop: isDesktop ? HEADER_HEIGHT : MOBILE_HEADER_HEIGHT,
        }}
      >
        {children}
      </div>
    </div>
  )
}

export default Layout
