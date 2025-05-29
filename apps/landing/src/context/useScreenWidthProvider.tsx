"use client"

import { createContext, ReactNode, useContext, useEffect, useState } from "react"

import Loader from "../components/ui/Loader"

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

  if (typeof window === "undefined" || isDesktop === null) {
    return (
      <div className="to-foreground/6 from-background/0 bg-background relative h-dvh w-screen bg-gradient-to-br">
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
