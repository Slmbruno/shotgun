"use client"

import React, { useState } from "react"
import { parseAsStringEnum, useQueryStates } from "nuqs"

import WalletSelectDropdown from "../swap/_components/WalletSelectDropdown"
import useWalletDataClient from "../trade/spot/_components/useWalletData"
import CopyTradingPortfolio from "./_components/CopyTradingPortfolio"
import PerpsPortfolio from "./_components/PerpsPortfolio"
import SpotPortfolio from "./_components/SpotPortfolio"
import MainTab from "~/components/MainTab"

import { useAccountStore } from "@shotgun/zustand"

import { env } from "~/env"

const tabs = env.NEXT_PUBLIC_DEV_ENV ? ["Spot", "Perps", "CopyTrading"] : ["Spot", "Perps"]

const PortfolioPage = () => {
  const [{ traderType }, setTraderType] = useQueryStates({
    traderType: parseAsStringEnum(tabs).withDefault("Spot"),
  })

  const { perpsWallet } = useWalletDataClient()

  const primaryWallet = useAccountStore((s) => s.primaryWallet)

  const [selectedWallet, setSelectedWallet] = useState<string>(primaryWallet ?? "")

  return (
    <div className="max-w-container mx-auto flex size-full flex-col gap-2 pt-4 lg:p-5">
      <div className="flex items-center justify-between px-4 lg:px-0">
        <MainTab
          role="portfolio-nav"
          activeTab={traderType}
          tabs={tabs.map((tab) => ({ value: tab, label: tab.replace("-", " ") }))}
          onChange={(value) => {
            void setTraderType({ traderType: value })
            if (value === "Perps") {
              setSelectedWallet(perpsWallet?.address ?? "")
            } else {
              setSelectedWallet(primaryWallet ?? "")
            }
          }}
        />
        {traderType === "Spot" && (
          <WalletSelectDropdown wallet={selectedWallet} setSelectedWallet={setSelectedWallet} />
        )}
      </div>

      {traderType === "Spot" ? (
        <SpotPortfolio key={selectedWallet} selectedWallet={selectedWallet} />
      ) : traderType === "Perps" ? (
        <PerpsPortfolio />
      ) : (
        <CopyTradingPortfolio />
      )}
    </div>
  )
}

export default PortfolioPage
