import React from 'react'

import Header from './Header'

import { HEADER_HEIGHT } from '../constants'

const Layout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="relative flex min-h-screen w-screen flex-col">
      <Header />

      <div
        className="relative w-full overflow-auto"
        style={{ height: `calc(100vh - ${HEADER_HEIGHT}px)`, marginTop: HEADER_HEIGHT }}
      >
        {children}
      </div>
    </div>
  )
}

export default Layout
