"use client"

import { createContext, ReactNode, useContext, useEffect, useState } from "react"

const MOBILE_BREAKPOINT = 1024

interface ScreenWidthContextType {
  isDesktop: boolean
}

const ScreenWidthContext = createContext<ScreenWidthContextType | undefined>(undefined)

export const ScreenWidthProvider = ({ children }: { children: ReactNode }) => {
  const [isDesktop, setIsDesktop] = useState<boolean | null>(null)

  useEffect(() => {
    // Ensure window is available (client-side only)
    const handleResize = () => setIsDesktop(window.innerWidth > MOBILE_BREAKPOINT)

    handleResize() // Set initial value
    window.addEventListener("resize", handleResize)

    return () => window.removeEventListener("resize", handleResize)
  }, [])

  // Don't render anything until we know screen size (prevents flickering)
  if (isDesktop === null) return <>Window undefined...</> //null

  return <ScreenWidthContext.Provider value={{ isDesktop }}>{children}</ScreenWidthContext.Provider>
}

export const useIsDesktop = () => {
  const context = useContext(ScreenWidthContext)

  if (!context) {
    throw new Error("useIsDesktop must be used within a ScreenWidthProvider")
  }

  return context.isDesktop
}
