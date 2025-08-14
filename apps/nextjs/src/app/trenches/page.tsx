"use client"

import React, { useMemo, useState } from "react"
import { BookmarkX, ChevronDown, Crosshair, List, Volume2 } from "lucide-react"

import Trench from "./_components/Trench"
import { FeatureEnabled } from "~/components/FeatureEnabled"
import { Button } from "~/components/ui"
import WalletsDropdown from "~/components/WalletsDropdown"

import { CurveStatus } from "@shotgun/types/trending"
import { cn } from "@shotgun/utils"
import { TPageKey } from "@shotgun/zustand/useSettingsStore"

import { useIsDesktop } from "~/context/ScreenWidthProvider"
import { TrenchesWebSocketClientProvider } from "./useTrenchesWebSocket"

const TrenchesPage = () => {
  const [mobileView, setMobileView] = useState<"new" | "graduating" | "graduated">("new")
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
  const isDesktop = useIsDesktop()

  return (
    <TrenchesWebSocketClientProvider>
      <div className="mx-auto flex size-full flex-col gap-4 p-2 lg:p-6">
        <div className="hidden items-center justify-between lg:flex">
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
          {(isDesktop || mobileView === "new") && (
            <Trench
              title="New Pairs"
              pageKey={TPageKey.TRENCHES_NEW}
              trenchType={CurveStatus.LATEST}
            />
          )}

          {(isDesktop || mobileView === "graduating") && (
            <Trench
              title="Graduating"
              pageKey={TPageKey.TRENCHES_GRADUATING}
              trenchType={CurveStatus.GRADUATING}
            />
          )}

          {(isDesktop || mobileView === "graduated") && (
            <Trench
              title="Graduated"
              pageKey={TPageKey.TRENCHES_GRADUATED}
              trenchType={CurveStatus.GRADUATED}
            />
          )}
        </div>

        <div className="bg-background inset-x-0 bottom-0 z-50 flex justify-between border-t lg:hidden">
          <button
            className={cn(
              "inline-flex h-12 flex-1 items-center justify-center gap-x-2",
              mobileView === "new" && "text-primary"
            )}
            onClick={() => setMobileView("new")}
          >
            New Pairs
          </button>

          <button
            className={cn(
              "inline-flex h-12 flex-1 items-center justify-center gap-x-2",
              mobileView === "graduating" && "text-primary"
            )}
            onClick={() => setMobileView("graduating")}
          >
            Graduating
          </button>

          <button
            className={cn(
              "inline-flex h-12 flex-1 items-center justify-center gap-x-2",
              mobileView === "graduated" && "text-primary"
            )}
            onClick={() => setMobileView("graduated")}
          >
            Graduated
          </button>
        </div>
      </div>
    </TrenchesWebSocketClientProvider>
  )
}

export default TrenchesPage
