"use client"

import React, { useMemo, useState } from "react"
import { parseAsStringLiteral, useQueryState } from "nuqs"

import { useSpotPortfolioQuery } from "@shotgun/hooks/portfolio"
import { useGetSolanaWalletTokenBalancesQuery } from "@shotgun/hooks/pulsar"

import SpotPortfolioStats from "./_components/SpotPortfolioStats"
import TokenPerformanceTable from "./_components/TokenPerformanceTable"
import PortfolioStats from "~/app/(traders)/perps/[address]/[protocol]/_components/PortfolioStats"
import TraderActivityTable from "~/app/(traders)/spot/[address]/_components/TraderActivityTable"
import WalletSelectDropdown from "~/app/swap/_components/WalletSelectDropdown"
import MainTab from "~/components/MainTab"
import { TableWrapper } from "~/components/ui/Table"

import { ChainKeys } from "@shotgun/types/chains"
import { PortfolioToken } from "@shotgun/types/portfolio"
import { PulsarTokenMetadata } from "@shotgun/types/pulsar"
import { useAccountStore } from "@shotgun/zustand"

import { solanaApiBaseUrl } from "~/constants"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import { env } from "~/env"

const tabs = ["Token Holdings", "Token Performance", "Trader Activity"] as const

export type PortfolioTokenConverted = {
  address: string
  balance?: number
  balanceValue?: number
  token?: PulsarTokenMetadata
  price?: number
} & PortfolioToken

const SpotTraderPage = () => {
  const primaryWallet = useAccountStore((s) => s.primaryWallet)
  const [selectedWallet, setSelectedWallet] = useState<string>(primaryWallet ?? "")
  const [tab, setTab] = useQueryState(
    "tab",
    parseAsStringLiteral(tabs).withDefault("Token Holdings")
  )
  const portfolioQuery = useSpotPortfolioQuery(solanaApiBaseUrl, selectedWallet)
  const isDesktop = useIsDesktop()

  const { data: walletBalances, isLoading: isLoadingWalletBalances } =
    useGetSolanaWalletTokenBalancesQuery(env.NEXT_PUBLIC_PULSAR_API_URL, {
      address: selectedWallet,
      authToken: env.NEXT_PUBLIC_DEV_ENV ? env.NEXT_PUBLIC_PULSAR_AUTH_TOKEN! : null,
    })

  const { holdings, tokenData } = useMemo(() => {
    if (!portfolioQuery.data?.tokens) return { tokenData: [], holdings: [] }

    const tokenData = Object.entries(portfolioQuery.data.tokens)
      .map(([address, token]) => {
        const pulsarData = walletBalances?.[address]

        if (!pulsarData)
          return {
            ...token,
            address,
            token: undefined,
            price: undefined,
            balance: undefined,
            balanceValue: undefined,
          }

        return {
          ...token,
          address,
          token: pulsarData.metadata,
          price: pulsarData.price,
          balance: Number(pulsarData.balance),
          balanceValue: Number(pulsarData.balance) * (pulsarData.price || 0),
        }
      })
      .sort((a, b) => b.realized - a.realized)

    const holdings = tokenData
      .filter((t) => t.balanceValue && t.balanceValue > 0)
      .sort((a, b) => (b.balanceValue || 0) - (a.balanceValue || 0))

    return { tokenData, holdings }
  }, [portfolioQuery.data?.tokens, walletBalances])

  const renderSelectedTab = () => {
    switch (tab) {
      case "Token Holdings":
        return (
          <TokenPerformanceTable
            data={holdings}
            isLoading={portfolioQuery.isLoading || isLoadingWalletBalances}
          />
        )
      case "Token Performance":
        return (
          <TokenPerformanceTable
            data={tokenData}
            holdings={false}
            isLoading={portfolioQuery.isLoading || isLoadingWalletBalances}
          />
        )

      case "Trader Activity":
        return (
          <TraderActivityTable traderAddress={"Hdc1HbX5LyEmnG8xzJHUuc8dM39iN3HF1gVJV5JxgHwN"} />
        )
      default:
        return (
          <div className="text-muted-foreground grid size-full place-content-center rounded-lg bg-white/[0.02]">
            Unavailable
          </div>
        )
    }
  }

  const Wrapper = isDesktop ? TableWrapper : "div"

  return (
    <div className="mx-auto flex size-full max-w-6xl flex-col gap-2 pt-4 lg:p-5">
      <div className="flex items-center justify-between">
        <p className="text-2xl">Spot Portfolio</p>

        <WalletSelectDropdown wallet={selectedWallet} setSelectedWallet={setSelectedWallet} />
      </div>

      <div className="grid w-full grid-cols-2 gap-2">
        <SpotPortfolioStats
          summary={portfolioQuery.data?.summary}
          isLoading={portfolioQuery.isLoading}
        />
        <PortfolioStats traderAddress={selectedWallet} chains={[ChainKeys.SOLANA]} />
      </div>

      <Wrapper className="flex min-h-0 flex-1 flex-col">
        <div className="border-b border-white/[0.03]">
          <MainTab
            role="spot-trader-tab"
            className="scrollbar-hide w-full overflow-scroll lg:w-fit lg:overflow-hidden"
            activeTab={tab}
            onChange={setTab}
            tabs={tabs.map((tab) => ({ value: tab, label: tab }))}
          />
        </div>
        {renderSelectedTab()}
      </Wrapper>
    </div>
  )
}

export default SpotTraderPage
