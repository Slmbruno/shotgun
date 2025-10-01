"use client"

import React from "react"
import { parseAsStringLiteral, useQueryStates } from "nuqs"

import PerpsTraders from "./_components/PerpsTraders"
import SpotTraders from "./_components/SpotTraders"
import FlashBuySheet from "./perps/_components/FlashBuySheet"
import { FeatureEnabled } from "~/components/FeatureEnabled"
import MainTab from "~/components/MainTab"

import { cn } from "@shotgun/utils"

const tabs = ["Spot", "Perps"]

const TradersPage = () => {
  const [{ traderType }, setParams] = useQueryStates({
    traderType: parseAsStringLiteral(tabs).withDefault("Spot"),
  })

  return (
    <div className="max-w-container mx-auto flex min-w-0 flex-1 flex-col gap-3 lg:px-6 lg:pt-2 lg:pb-6">
      <div className="hidden items-center justify-between lg:flex">
        <MainTab
          className="w-fit"
          activeTab={traderType}
          tabs={tabs.map((tab) => ({ value: tab, label: tab + " Traders" }))}
          onChange={(tab) => setParams({ traderType: tab })}
        />

        <FeatureEnabled featureFlag="QA_TESTING">
          <FlashBuySheet />
        </FeatureEnabled>
      </div>

      {traderType === "Perps" ? <PerpsTraders /> : <SpotTraders />}

      <div className="bg-background inset-x-0 bottom-0 z-50 flex justify-between border-t lg:hidden">
        <button
          className={cn(
            "inline-flex h-12 flex-1 items-center justify-center gap-x-2",
            traderType === "Spot" && "text-primary"
          )}
          onClick={() => setParams({ traderType: "Spot" })}
        >
          Spot Traders
        </button>

        <button
          className={cn(
            "inline-flex h-12 flex-1 items-center justify-center gap-x-2",
            traderType === "Perps" && "text-primary"
          )}
          onClick={() => setParams({ traderType: "Perps" })}
        >
          Perps Traders
        </button>
      </div>
    </div>
  )
}

export default TradersPage
