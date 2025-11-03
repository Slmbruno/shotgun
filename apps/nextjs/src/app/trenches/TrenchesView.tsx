"use client"

import React, { useState } from "react"

import Trench from "./_components/Trench"
import MainTab from "~/components/MainTab"

import { CurveStatus } from "@shotgun/types/trending"
import { TPageKey } from "@shotgun/zustand/useSettingsStore"

import { useIsDesktop } from "~/context/ScreenWidthProvider"

const TrenchesView = () => {
  const [trenchesMobileView, setTrenchesMobileView] = useState<CurveStatus>(CurveStatus.LATEST)

  const isDesktop = useIsDesktop()

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <MainTab
        role="trenches-view-tab"
        className="border-b lg:hidden lg:border-b-0"
        tabs={[
          { value: CurveStatus.LATEST, label: "New Pairs" },
          { value: CurveStatus.GRADUATING, label: "Graduating" },
          { value: CurveStatus.GRADUATED, label: "Graduated" },
        ]}
        activeTab={trenchesMobileView}
        onChange={setTrenchesMobileView}
      />

      <div className="flex min-h-0 flex-1 gap-5 p-2 lg:p-0">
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
    </div>
  )
}

export default TrenchesView
