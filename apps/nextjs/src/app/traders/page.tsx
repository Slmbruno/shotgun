"use client"

import React from "react"
import { parseAsStringLiteral, useQueryStates } from "nuqs"

import PerpsTraders from "./_components/PerpsTraders"
import SpotTraders from "./_components/SpotTraders"
import FlashBuySheet from "./perps/_components/FlashBuySheet"
import { FeatureEnabled } from "~/components/FeatureEnabled"
import MainTab from "~/components/MainTab"

const tabs = ["Spot", "Perps"]

const TradersPage = () => {
  const [{ traderType }, setParams] = useQueryStates({
    traderType: parseAsStringLiteral(tabs).withDefault("Spot"),
  })

  return (
    <div className="max-w-container mx-auto flex size-full flex-col gap-3 px-6 pt-2 pb-6">
      <div className="flex items-center justify-between">
        <MainTab
          className="w-fit"
          activeTab={traderType}
          tabs={tabs.map((tab) => ({ value: tab, label: tab }))}
          onChange={(tab) => setParams({ traderType: tab })}
        />

        <FeatureEnabled featureFlag="QA_TESTING">
          <FlashBuySheet />
        </FeatureEnabled>
      </div>

      {traderType === "Perps" ? <PerpsTraders /> : <SpotTraders />}
    </div>
  )
}

export default TradersPage
