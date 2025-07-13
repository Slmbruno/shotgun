"use client"

import React, { useMemo } from "react"
import { BookmarkX, ChevronDown, Crosshair, List, Volume2 } from "lucide-react"

import Trench from "./_components/Trench"
import { FeatureEnabled } from "~/components/FeatureEnabled"
import { Button } from "~/components/ui"
import WalletsDropdown from "~/components/WalletsDropdown"

import { CurveStatus } from "@shotgun/types/trending"
import { TPageKey } from "@shotgun/zustand/useSettingsStore"

import { TrenchesWebSocketClientProvider } from "./useTrenchesWebSocket"

const TrenchesPage = () => {
  const headerButtons = useMemo(
    () => (
      <div className="flex items-center gap-2 text-red-500">
        <Button variant="ghost" size="icon">
          <BookmarkX className="size-4" />
        </Button>

        <Button variant="ghost" size="icon">
          <Volume2 className="size-4" />
        </Button>

        <Button variant="ghost" size="icon">
          <Crosshair className="size-4" />
        </Button>
      </div>
    ),
    []
  )

  return (
    <TrenchesWebSocketClientProvider>
      <div className="mx-auto flex size-full flex-col gap-4 p-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl">Trenches</h1>

          <div className="flex items-center gap-4">
            <FeatureEnabled featureFlag="DEV_ENV">
              <Button variant="outline" className="gap-2 text-red-500">
                <List className="size-4" />
                Display
                <ChevronDown className="size-4" />
              </Button>

              {headerButtons}
            </FeatureEnabled>

            <WalletsDropdown trading />
          </div>
        </div>

        <div className="flex min-h-0 flex-1 gap-5">
          <Trench
            title="New Pairs"
            pageKey={TPageKey.TRENCHES_NEW}
            trenchType={CurveStatus.LATEST}
          />
          <Trench
            title="Graduating"
            pageKey={TPageKey.TRENCHES_GRADUATING}
            trenchType={CurveStatus.GRADUATING}
          />
          <Trench
            title="Graduated"
            pageKey={TPageKey.TRENCHES_GRADUATED}
            trenchType={CurveStatus.GRADUATED}
          />
        </div>
      </div>
    </TrenchesWebSocketClientProvider>
  )
}

export default TrenchesPage
