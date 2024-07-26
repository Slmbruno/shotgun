import React from 'react'

import Header from './Header'

import { HEADER_HEIGHT, MOBILE_HEADER_HEIGHT } from '../constants'
import { useIsDesktop } from '../hooks'

const Layout = ({ children }: { children: React.ReactNode }) => {
  const isDesktop = useIsDesktop()

  return (
    <div className="relative flex min-h-screen w-screen flex-col">
      <Header />

      <div
        className="relative w-full overflow-auto"
        style={{
          height: `calc(100vh - ${isDesktop ? HEADER_HEIGHT : MOBILE_HEADER_HEIGHT}px)`,
          marginTop: isDesktop ? HEADER_HEIGHT : MOBILE_HEADER_HEIGHT,
        }}
      >
        {children}
      </div>
    </div>
  )
}

export default Layout
