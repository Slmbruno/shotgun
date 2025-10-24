"use client"

import React, { useEffect, useState } from "react"
import { AlignHorizontalDistributeCenter, Table } from "lucide-react"
import { parseAsString, parseAsStringEnum, useQueryStates } from "nuqs"

import useWalletDataClient from "../trade/spot/_components/useWalletData"
import CopyTradingPortfolio from "./_components/CopyTradingPortfolio"
import MultiWalletSelectDropdown from "./_components/MultiWalletSelectDropdown"
import PerpsPortfolio from "./_components/PerpsPortfolio"
import SpotPortfolio from "./_components/SpotPortfolio"
import MainTab from "~/components/MainTab"
import { TabSwitch } from "~/components/ui"
import BottomNavigation from "~/components/ui/BottomNavigation"

import { useAccountStore } from "@shotgun/zustand"

import { useIsDesktop } from "~/context/ScreenWidthProvider"
import { env } from "~/env"

const tabs = env.NEXT_PUBLIC_DEV_ENV ? ["Spot", "Perps", "CopyTrading"] : ["Spot", "Perps"]

const PortfolioPage = () => {
  const [{ traderType, wallet }, setQueryStates] = useQueryStates({
    traderType: parseAsStringEnum(tabs).withDefault("Spot"),
    wallet: parseAsString,
  })
  const [mobileTab, setMobileTab] = useState<"Stats" | "Tables">("Stats")

  const { spotWallets } = useWalletDataClient()

  const items = [
    {
      onClick: () => setMobileTab("Stats"),
      Icon: AlignHorizontalDistributeCenter,
      label: "Trader Stats",
    },
    {
      onClick: () => setMobileTab("Tables"),
      Icon: Table,
      label: "Tables",
    },
  ]

  const activeItem = mobileTab === "Stats" ? "Trader Stats" : "Tables"

  const isDesktop = useIsDesktop()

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

  if (isDesktop)
    return (
      <div className="max-w-container relative mx-auto flex min-w-0 flex-1 flex-col pt-4 lg:h-auto lg:gap-5 lg:p-5">
        <div className="flex items-center justify-between border-b p-3 lg:border-b-0 lg:p-0">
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
          <SpotPortfolio key={wallet} selectedWallets={selectedWallets} selectedTab={mobileTab} />
        ) : traderType === "Perps" ? (
          <PerpsPortfolio />
        ) : (
          <CopyTradingPortfolio />
        )}
      </div>
    )

  return (
    <div className="max-w-container mx-auto flex min-w-0 flex-1 flex-col lg:px-6 lg:pt-2 lg:pb-6">
      <div className="flex items-center justify-between border-b p-3 lg:border-b-0 lg:p-0">
        <TabSwitch
          role="portfolio-nav"
          tabs={tabs.map((tab) => ({ value: tab, label: tab.replace("-", " ") }))}
          activeTab={traderType}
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

      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto lg:pb-0">
        {traderType === "Spot" ? (
          <SpotPortfolio key={wallet} selectedWallets={selectedWallets} selectedTab={mobileTab} />
        ) : traderType === "Perps" ? (
          <PerpsPortfolio selectedTab={mobileTab} />
        ) : (
          <CopyTradingPortfolio />
        )}
      </div>

      <BottomNavigation items={items} activeItem={activeItem} />
    </div>
  )
}

export default PortfolioPage
