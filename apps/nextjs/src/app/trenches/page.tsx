"use client"

import React, { useMemo } from "react"
import { BookmarkX, ChevronDown, Crosshair, List, Volume2 } from "lucide-react"

import Trench from "./_components/Trench"
import { FeatureEnabled } from "~/components/FeatureEnabled"
import { Button } from "~/components/ui"
import WalletsDropdown from "~/components/WalletsDropdown"

import { TrenchData } from "@shotgun/types/trenches"
import { CurveStatus } from "@shotgun/types/trending"
import { TPageKey } from "@shotgun/zustand/useSettingsStore"

import { useTrenchesQuery } from "./useTrenchesQuery"
import { WebSocketClientProvider } from "./WebsocketClient"

const TrenchesPage = () => {
  const trenches = useTrenchesQuery()

  const { graduated, graduating, latest } = useMemo(() => {
    if (!trenches.data) {
      return { graduated: [], graduating: [], latest: [] }
    }

    const graduated: TrenchData[] = []
    const graduating: TrenchData[] = []
    const latest: TrenchData[] = []

    Object.values(trenches.data).forEach((trench) => {
      switch (trench.curve_status) {
        case CurveStatus.GRADUATED:
          graduated.push(trench)
          break
        case CurveStatus.GRADUATING:
          graduating.push(trench)
          break
        case CurveStatus.LATEST:
          latest.push(trench)
          break
        default:
          latest.push(trench)
          break
      }
    })

    return {
      graduated: graduated.sort((a, b) => (b.migrated_time ?? 0) - (a.migrated_time ?? 0)),
      graduating: graduating.sort((a, b) => (b.curve_percent ?? 0) - (a.curve_percent ?? 0)),
      latest: latest.sort((a, b) => (b.created_time ?? 0) - (a.created_time ?? 0)),
    }
  }, [trenches.data])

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
    <WebSocketClientProvider>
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
            data={latest}
            trenchType={CurveStatus.LATEST}
          />
          <Trench
            title="Graduating"
            pageKey={TPageKey.TRENCHES_GRADUATING}
            data={graduating}
            trenchType={CurveStatus.GRADUATING}
          />
          <Trench
            title="Graduated"
            pageKey={TPageKey.TRENCHES_GRADUATED}
            data={graduated}
            trenchType={CurveStatus.GRADUATED}
          />
        </div>
      </div>
    </WebSocketClientProvider>
  )
}

export default TrenchesPage
