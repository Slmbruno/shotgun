"use client"

import React from "react"
import { BarChartBig, LocateFixed } from "lucide-react"
import { parseAsStringLiteral, useQueryStates } from "nuqs"

import PerpsTraders from "./_components/PerpsTraders"
import SpotTraders from "./_components/SpotTraders"
import FlashBuySheet from "./perps/_components/FlashBuySheet"
import { FeatureEnabled } from "~/components/FeatureEnabled"
import MainTab from "~/components/MainTab"
import BottomNavigation from "~/components/ui/BottomNavigation"

const tabs = ["Spot", "Perps"]

const TradersPage = () => {
  const [{ traderType }, setParams] = useQueryStates({
    traderType: parseAsStringLiteral(tabs).withDefault("Spot"),
  })

  return (
    <div className="max-w-container mx-auto flex min-w-0 flex-1 flex-col lg:px-6 lg:pt-2 lg:pb-6">
      <div className="mb-4 hidden items-center justify-between lg:flex">
        <MainTab
          role="traders-nav-tab"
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

      <BottomNavigation
        activeItem={traderType === "Spot" ? "Spot Traders" : "Perps Traders"}
        items={[
          {
            Icon: LocateFixed,
            label: "Spot Traders",
            onClick: () => void setParams({ traderType: "Spot" }),
          },
          {
            Icon: BarChartBig,
            label: "Perps Traders",
            onClick: () => void setParams({ traderType: "Perps" }),
          },
        ]}
      />
    </div>
  )
}

export default TradersPage
