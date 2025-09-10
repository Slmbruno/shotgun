"use client"

import React, { useEffect, useMemo } from "react"
import { parseAsString, parseAsStringEnum, useQueryStates } from "nuqs"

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
  const portfolioWallet = useAccountStore((s) => s.portfolioWallet)
  const primaryWallet = useAccountStore((s) => s.primaryWallet)
  const { setPortfolioWallet } = useAccountStore((s) => s.actions)

  const { perpsWallet, spotWallets } = useWalletDataClient()

  const [{ traderType, wallet }, setQueryStates] = useQueryStates({
    traderType: parseAsStringEnum(tabs).withDefault("Spot"),
    wallet: parseAsString.withDefault(portfolioWallet || primaryWallet || ""),
  })

  // Determine what the wallet should be for the current trader type
  const expectedWallet = useMemo(() => {
    if (traderType === "Perps") {
      return perpsWallet?.address
    }

    if (spotWallets.length === 0) return undefined

    if (wallet && spotWallets.some((w) => w.address === wallet)) {
      return wallet
    }

    const preferredWallet = portfolioWallet || primaryWallet
    return (
      spotWallets.find((w) => w.address === preferredWallet)?.address || spotWallets[0]?.address
    )
  }, [traderType, perpsWallet?.address, spotWallets, wallet, portfolioWallet, primaryWallet])

  const safeWallet = useMemo(() => {
    if (traderType === "Perps") return expectedWallet

    if (expectedWallet === perpsWallet?.address) {
      const preferredWallet = portfolioWallet || primaryWallet
      return (
        spotWallets.find((w) => w.address === preferredWallet)?.address || spotWallets[0]?.address
      )
    }

    return expectedWallet
  }, [
    traderType,
    expectedWallet,
    perpsWallet?.address,
    spotWallets,
    portfolioWallet,
    primaryWallet,
  ])

  // Update URL if wallet doesn't match expected
  useEffect(() => {
    if (expectedWallet && wallet !== expectedWallet) {
      void setQueryStates({ wallet: expectedWallet })
    }
  }, [expectedWallet, wallet, setQueryStates])

  useEffect(() => {
    if (traderType === "Spot" && wallet && wallet !== portfolioWallet) {
      setPortfolioWallet(wallet)
    }
  }, [wallet, traderType, portfolioWallet, setPortfolioWallet])

  if (!safeWallet) {
    return null
  }

  return (
    <div className="max-w-container mx-auto flex size-full flex-col gap-5 pt-4 lg:p-5">
      <div className="flex items-center justify-between px-4 lg:px-0">
        <MainTab
          role="portfolio-nav"
          activeTab={traderType}
          tabs={tabs.map((tab) => ({ value: tab, label: tab.replace("-", " ") }))}
          onChange={async (value) => await setQueryStates({ traderType: value })}
        />
        {traderType === "Spot" && (
          <WalletSelectDropdown
            wallet={safeWallet}
            setSelectedWallet={(w) => setQueryStates({ wallet: w })}
          />
        )}
      </div>

      {traderType === "Spot" ? (
        <SpotPortfolio key={safeWallet} selectedWallet={safeWallet} />
      ) : traderType === "Perps" ? (
        <PerpsPortfolio />
      ) : (
        <CopyTradingPortfolio />
      )}
    </div>
  )
}

export default PortfolioPage
