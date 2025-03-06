"use client"

import { createContext, ReactNode, useContext, useEffect, useState } from "react"

import Loader from "~/components/Loader"

const MOBILE_BREAKPOINT = 1024

interface ScreenWidthContextType {
  isDesktop: boolean
}

const ScreenWidthContext = createContext<ScreenWidthContextType | undefined>(undefined)

export const ScreenWidthProvider = ({ children }: { children: ReactNode }) => {
  const [isDesktop, setIsDesktop] = useState<boolean | null>(null)

  useEffect(() => {
    const handleResize = () => setIsDesktop(window.innerWidth > MOBILE_BREAKPOINT)

    handleResize()
    window.addEventListener("resize", handleResize)

    return () => window.removeEventListener("resize", handleResize)
  }, [])

  //TODO: check
  if (isDesktop === null) {
    return (
      <div className="relative h-dvh w-screen bg-[radial-gradient(167%_141%_at_100%_100%,_rgba(92,_124,_237,_0.1)_0%,_rgba(92,_124,_237,0)_100%)]">
        <Loader contained />
      </div>
    )
  }

  return <ScreenWidthContext.Provider value={{ isDesktop }}>{children}</ScreenWidthContext.Provider>
}

export const useIsDesktop = () => {
  const context = useContext(ScreenWidthContext)

  if (!context) {
    throw new Error("useIsDesktop must be used within a ScreenWidthProvider")
  }

  return context.isDesktop
}
