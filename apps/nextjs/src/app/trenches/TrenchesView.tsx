"use client"

import React, { useState } from "react"

import Trench from "./_components/Trench"

import { CurveStatus } from "@shotgun/types/trending"
import { cn } from "@shotgun/utils"
import { TPageKey } from "@shotgun/zustand/useSettingsStore"

import { useIsDesktop } from "~/context/ScreenWidthProvider"

interface TrenchesViewProps {
  className?: string
}

const TrenchesView = ({ className }: TrenchesViewProps) => {
  const [trenchesMobileView, setTrenchesMobileView] = useState<CurveStatus>(CurveStatus.LATEST)

  const isDesktop = useIsDesktop()

  return (
    <div className={cn("flex min-h-0 flex-1 flex-col", className)}>
      <div className="flex min-h-0 flex-1 gap-5">
        {(isDesktop || trenchesMobileView === CurveStatus.LATEST) && (
          <Trench
            title="New Pairs"
            pageKey={TPageKey.TRENCHES_NEW}
            trenchType={CurveStatus.LATEST}
          />
        )}

        {(isDesktop || trenchesMobileView === CurveStatus.GRADUATING) && (
          <Trench
            title="Graduating"
            pageKey={TPageKey.TRENCHES_GRADUATING}
            trenchType={CurveStatus.GRADUATING}
          />
        )}

        {(isDesktop || trenchesMobileView === CurveStatus.GRADUATED) && (
          <Trench
            title="Graduated"
            pageKey={TPageKey.TRENCHES_GRADUATED}
            trenchType={CurveStatus.GRADUATED}
          />
        )}
      </div>

      <div className="flex justify-between lg:hidden">
        <button
          className={cn(
            "inline-flex h-12 flex-1 items-center justify-center gap-x-2",
            trenchesMobileView === CurveStatus.LATEST && "text-primary"
          )}
          onClick={() => setTrenchesMobileView(CurveStatus.LATEST)}
        >
          New Pairs
        </button>

        <button
          className={cn(
            "inline-flex h-12 flex-1 items-center justify-center gap-x-2",
            trenchesMobileView === CurveStatus.GRADUATING && "text-primary"
          )}
          onClick={() => setTrenchesMobileView(CurveStatus.GRADUATING)}
        >
          Graduating
        </button>

        <button
          className={cn(
            "inline-flex h-12 flex-1 items-center justify-center gap-x-2",
            trenchesMobileView === CurveStatus.GRADUATED && "text-primary"
          )}
          onClick={() => setTrenchesMobileView(CurveStatus.GRADUATED)}
        >
          Graduated
        </button>
      </div>
    </div>
  )
}

export default TrenchesView
