"use client"

import { useEffect, useState } from "react"

// TODO: find a better way to detect desktop vs mobile
const useIsDesktop = () => {
  const [width, setWidth] = useState<number | null>(null)

  // Define the function outside of the useEffect hook
  const handleWindowSizeChange = () => {
    if (typeof window !== "undefined") {
      setWidth(window.innerWidth)
    }
  }

  useEffect(() => {
    // Check if window is defined (i.e., the code is running on the client side)
    if (typeof window !== "undefined") {
      setWidth(window.innerWidth)

      window.addEventListener("resize", handleWindowSizeChange)

      return () => {
        window.removeEventListener("resize", handleWindowSizeChange)
      }
    }
  }, [])

  const isDesktop = width !== null ? width > 1024 : false // tailwind lg: def

  return isDesktop
}

export default useIsDesktop
