"use client"

import React from "react"

import { Toaster } from "~/components/ui/Sonner"

import { useIsDesktop } from "./ScreenWidthProvider"

const ToasterProvider = () => {
  const isDesktop = useIsDesktop()
  return (
    <Toaster richColors visibleToasts={9} position={isDesktop ? "bottom-right" : "top-center"} />
  )
}

export default ToasterProvider
