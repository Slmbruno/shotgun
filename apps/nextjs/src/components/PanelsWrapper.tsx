"use client"

import React, { useMemo } from "react"
import { usePathname } from "next/navigation"

import { useSettingsStore } from "@shotgun/zustand"

import ResizableVertical from "./ResizableVertical"
import { WalletTrackerInline } from "./WalletTracker"

const PanelsWrapper = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname()
  const walletTrackerLayoutMode = useSettingsStore((s) => s.walletTrackerLayoutMode)
  const showWalletTracker = useSettingsStore((s) => s.walletTracker)

  const walletPanel = useMemo(
    () => (
      <ResizableVertical
        key="wallet"
        persistKey="wallet-tracker"
        initialWidth={408}
        minWidth={408}
        maxWidth={700}
        handlePosition={walletTrackerLayoutMode === "left" ? "right" : "left"}
        className="flex-shrink-0"
      >
        <WalletTrackerInline />
      </ResizableVertical>
    ),
    [walletTrackerLayoutMode]
  )

  const panels = useMemo(() => {
    const result = []
    const shouldShowWalletTrackerPanel = showWalletTracker && pathname !== "/traders/favorites"

    if (shouldShowWalletTrackerPanel && walletTrackerLayoutMode === "left") {
      result.push(walletPanel)
    }

    result.push(<React.Fragment key="children">{children}</React.Fragment>)

    if (shouldShowWalletTrackerPanel && walletTrackerLayoutMode === "right") {
      result.push(walletPanel)
    }

    return result
  }, [showWalletTracker, pathname, walletTrackerLayoutMode, children, walletPanel])

  return <div className="relative flex size-full">{panels}</div>
}

export default PanelsWrapper
