"use client"

import React, { useEffect, useState } from "react"
import { parseAsString, parseAsStringEnum, useQueryStates } from "nuqs"

import useWalletDataClient from "../trade/spot/_components/useWalletData"
import CopyTradingPortfolio from "./_components/CopyTradingPortfolio"
import MultiWalletSelectDropdown from "./_components/MultiWalletSelectDropdown"
import PerpsPortfolio from "./_components/PerpsPortfolio"
import SpotPortfolio from "./_components/SpotPortfolio"
import MainTab from "~/components/MainTab"

import { useAccountStore } from "@shotgun/zustand"

import { env } from "~/env"

const tabs = env.NEXT_PUBLIC_DEV_ENV ? ["Spot", "Perps", "CopyTrading"] : ["Spot", "Perps"]

const PortfolioPage = () => {
  const [{ traderType, wallet }, setQueryStates] = useQueryStates({
    traderType: parseAsStringEnum(tabs).withDefault("Spot"),
    wallet: parseAsString,
  })

  const { spotWallets } = useWalletDataClient()

  const portfolioWallets = useAccountStore((s) => s.portfolioWallets)
  const { setPortfolioWallets } = useAccountStore((s) => s.actions)

  const [selectedWallets, setSelectedWallets] = useState<string[]>([])

  // Update selectedWallets when dependencies change
  useEffect(() => {
    if (wallet) {
      setSelectedWallets([wallet])
    } else if (portfolioWallets.length > 0) {
      setSelectedWallets(portfolioWallets)
    } else if (spotWallets.length > 0) {
      setSelectedWallets(spotWallets.map((w) => w.address))
    }
  }, [wallet, portfolioWallets, spotWallets])

  return (
    <div className="max-w-container mx-auto flex min-w-0 flex-1 flex-col gap-5 pt-4 lg:p-5">
      <div className="flex items-center justify-between px-4 lg:px-0">
        <MainTab
          role="portfolio-nav"
          activeTab={traderType}
          tabs={tabs.map((tab) => ({ value: tab, label: tab.replace("-", " ") }))}
          onChange={async (value) => await setQueryStates({ traderType: value })}
        />
        {traderType === "Spot" && (
          <MultiWalletSelectDropdown
            wallets={spotWallets.map((w) => w.address)}
            selectedWallets={selectedWallets}
            setSelectedWallets={(newWallets) => {
              // Ensure we never set an empty array when wallets are available
              if (newWallets.length === 0 && spotWallets.length > 0) {
                return // Don't update if trying to clear all wallets
              }

              setSelectedWallets(newWallets)
              setPortfolioWallets(newWallets)
            }}
          />
        )}
      </div>

      {traderType === "Spot" ? (
        <SpotPortfolio key={wallet} selectedWallets={selectedWallets} />
      ) : traderType === "Perps" ? (
        <PerpsPortfolio />
      ) : (
        <CopyTradingPortfolio />
      )}
    </div>
  )
}

export default PortfolioPage
