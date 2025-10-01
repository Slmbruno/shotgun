"use client"

import React, { useMemo } from "react"
import { usePathname } from "next/navigation"

import { TopMoversWidgetInline } from "../app/top-movers/_components/TopMoversWidget"
import { TrenchesWidgetInline } from "../app/trenches/_components/TrenchesWidget"

import { useSettingsStore } from "@shotgun/zustand"

import ResizableVertical from "./ResizableVertical"
import { WalletTrackerInline } from "./WalletTracker"

const PanelsWrapper = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname()

  const showTrenches = useSettingsStore((s) => s.trenches)
  const showTopMovers = useSettingsStore((s) => s.topMovers)
  const showWalletTracker = useSettingsStore((s) => s.walletTracker)

  const walletTrackerLayoutMode = useSettingsStore((s) => s.walletTrackerLayoutMode)
  const trenchesLayoutMode = useSettingsStore((s) => s.trenchesLayoutMode)
  const topMoversLayoutMode = useSettingsStore((s) => s.topMoversLayoutMode)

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

  const trenchesPanel = useMemo(
    () => (
      <ResizableVertical
        key="trenches"
        persistKey="trenches"
        initialWidth={500}
        minWidth={500}
        maxWidth={700}
        handlePosition={trenchesLayoutMode === "left" ? "right" : "left"}
        className="flex-shrink-0"
      >
        <TrenchesWidgetInline />
      </ResizableVertical>
    ),
    [trenchesLayoutMode]
  )

  const topMoversPanel = useMemo(
    () => (
      <ResizableVertical
        key="top-movers"
        persistKey="top-movers"
        initialWidth={500}
        minWidth={500}
        maxWidth={700}
        handlePosition={topMoversLayoutMode === "left" ? "right" : "left"}
        className="flex-shrink-0"
      >
        <TopMoversWidgetInline />
      </ResizableVertical>
    ),
    [topMoversLayoutMode]
  )

  const panels = useMemo(() => {
    const result = []
    const shouldShowWalletTrackerPanel = showWalletTracker && pathname !== "/traders/favorites"
    const shouldShowTrenchesPanel = showTrenches && pathname !== "/trenches"
    const shouldShowTopMoversPanel = showTopMovers && pathname !== "/top-movers"

    if (shouldShowWalletTrackerPanel && walletTrackerLayoutMode === "left") {
      result.push(walletPanel)
    }

    if (shouldShowTrenchesPanel && trenchesLayoutMode === "left") {
      result.push(trenchesPanel)
    }

    if (shouldShowTopMoversPanel && topMoversLayoutMode === "left") {
      result.push(topMoversPanel)
    }

    result.push(<React.Fragment key="children">{children}</React.Fragment>)

    if (shouldShowWalletTrackerPanel && walletTrackerLayoutMode === "right") {
      result.push(walletPanel)
    }

    if (shouldShowTrenchesPanel && trenchesLayoutMode === "right") {
      result.push(trenchesPanel)
    }

    if (shouldShowTopMoversPanel && topMoversLayoutMode === "right") {
      result.push(topMoversPanel)
    }

    return result
  }, [
    showWalletTracker,
    pathname,
    walletTrackerLayoutMode,
    showTrenches,
    trenchesLayoutMode,
    showTopMovers,
    topMoversLayoutMode,
    children,
    walletPanel,
    trenchesPanel,
    topMoversPanel,
  ])

  return <div className="relative flex size-full">{panels}</div>
}

export default PanelsWrapper
