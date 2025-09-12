"use client"

import React, { useEffect } from "react"
import { parseAsStringLiteral, useQueryStates } from "nuqs"

import BlacklistDialog from "./_components/BlacklistDialog"
import { FeatureEnabled } from "~/components/FeatureEnabled"
import MainTab from "~/components/MainTab"
import WalletsDropdown from "~/components/WalletsDropdown"

import { cn } from "@shotgun/utils"

import { env } from "~/env"
import TopMoversView from "./TopMoversView"
import TrenchesView from "./TrenchesView"
import { TopMoversWebSocketProvider } from "./useTopMoversWebSocket"
import { TrenchesWebSocketClientProvider } from "./useTrenchesWebSocket"

const tabs = ["Trenches", "Top Movers"]

const TrenchesPage = () => {
  const [{ view }, setParams] = useQueryStates({
    view: parseAsStringLiteral(tabs).withDefault("Trenches"),
  })

  useEffect(() => {
    if (env.NEXT_PUBLIC_QA_TESTING !== "true" && view !== "Trenches") {
      void setParams({ view: "Trenches" })
    }
  }, [setParams, view])

  return (
    <TrenchesWebSocketClientProvider>
      <TopMoversWebSocketProvider>
        <div className="mx-auto flex size-full flex-col gap-4 p-2 lg:p-6">
          <div className="hidden items-center justify-end lg:flex">
            <FeatureEnabled featureFlag="QA_TESTING">
              <MainTab
                className="w-fit"
                activeTab={view}
                tabs={tabs.map((tab) => ({ value: tab, label: tab }))}
                onChange={(tab) => setParams({ view: tab })}
              />
            </FeatureEnabled>

            <div className="flex items-center gap-4">
              <BlacklistDialog />
              <WalletsDropdown trading />
            </div>
          </div>

          {/* Main content area */}
          {view === "Trenches" ? <TrenchesView /> : <TopMoversView />}

          {/* Mobile main navigation */}
          <div className="bg-background inset-x-0 bottom-0 z-50 border-t lg:hidden">
            <div className="flex">
              <button
                className={cn(
                  "inline-flex h-12 flex-1 items-center justify-center gap-x-2",
                  view === "Trenches" && "text-primary"
                )}
                onClick={() => setParams({ view: "Trenches" })}
              >
                Trenches
              </button>

              <button
                className={cn(
                  "inline-flex h-12 flex-1 items-center justify-center gap-x-2",
                  view === "Top Movers" && "text-primary"
                )}
                onClick={() => setParams({ view: "Top Movers" })}
              >
                Top Movers
              </button>
            </div>
          </div>
        </div>
      </TopMoversWebSocketProvider>
    </TrenchesWebSocketClientProvider>
  )
}

export default TrenchesPage
