import React from "react"

import Header from "./Header"

const Layout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="bg-background relative flex min-h-dvh w-screen flex-col font-[family-name:var(--font-geist-sans)]">
      <div className="absolute inset-0 bg-[linear-gradient(292.68deg,_rgba(92,_124,_237,_0.1)_0%,_rgba(92,_124,_237,_0)_100%)]" />
      <Header />

      <div className="relative mt-[var(--spacing-mobile-header)] h-[calc(100vh-(var(--spacing-mobile-header)))] w-full overflow-auto lg:mt-[var(--spacing-header)] lg:h-[calc(100vh-(var(--spacing-header)))]">
        {children}
      </div>
    </div>
  )
}

export default Layout
