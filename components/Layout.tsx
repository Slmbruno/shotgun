import React from 'react'
import Header from './Header'
import { HEADER_HEIGHT } from '../constants'

const Layout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="relative flex h-screen w-screen flex-col">
      <Header />

      <div
        className="relative flex w-full flex-col"
        style={{ minHeight: `calc(100% - ${HEADER_HEIGHT}px)` }}
      >
        {children}
      </div>
    </div>
  )
}

export default Layout
