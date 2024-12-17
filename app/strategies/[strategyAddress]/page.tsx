"use client"

import React from "react"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { parseAsStringLiteral, useQueryStates } from "nuqs"

import { useCurrencyFormatter } from "~/hooks"

import WalletsTable from "./_components/WalletsTable"
import MainTab from "~/app/traders/components/MainTab"
import Identicon from "~/components/Identicon"

import { cn } from "~/utils"
import { formatAmount, formatPercentage } from "~/utils/format"
import vault from "./mockdata.json"

const tabs = ["wallets", "tokenPerformance", "stats"] as const

const Wrapper = ({ children }: { children: React.ReactNode }) => (
  <div className="w-full gap-4 rounded-2xl bg-white/[0.02] px-4 py-3">{children}</div>
)
const StrategyAddressPage = () => {
  const [{ activeTab }, setParams] = useQueryStates({
    activeTab: parseAsStringLiteral(tabs).withDefault("wallets"),
  })

  const { formatCurrency } = useCurrencyFormatter()

  return (
    <div className="flex size-full flex-col gap-6 px-6 pb-6 pt-2">
      <div className="flex items-center gap-3 truncate">
        <Link
          href="/strategies"
          className="flex cursor-pointer items-center gap-3 text-[#777E8C] hover:text-white"
        >
          <ArrowLeft className="size-5" />
        </Link>

        <Identicon string={vault.address} size={24} />

        <p className="truncate text-base">{vault.name}</p>

        <span className="rounded-full bg-[#ABAEB91A] px-2 py-0.5">5 Wallets</span>
      </div>
      <section>
        <h2 className="mb-4 font-bold">Most Popular Vaults</h2>

        <div className="flex gap-4">
          <Wrapper>
            <p className="text-lg font-bold">{formatCurrency(vault.copiers)}</p>
            <p className="text-[#ABAEB9]">Current Balance</p>
          </Wrapper>

          <Wrapper>
            <div className="flex items-center justify-between">
              <p
                className={cn(
                  "text-lg font-bold",
                  vault.roi > 0 ? "text-[#60CA8B]" : "text-[#E34F52]"
                )}
              >
                {formatCurrency(vault.copiers)}
              </p>
              <p
                className={cn(
                  "h-fit rounded-full px-2 py-0.5 text-sm",
                  vault.roi > 0
                    ? "bg-[#60CA8B]/10 text-[#60CA8B]"
                    : "bg-[#E34F52]/10 text-[#E34F52]"
                )}
              >
                {formatPercentage(vault.roi)}
              </p>
            </div>
            <p className="text-[#ABAEB9]">Realized PnL</p>
          </Wrapper>

          <Wrapper>
            <div className="flex items-center justify-between">
              <p
                className={cn(
                  "text-lg font-bold",
                  vault.roi > 0 ? "text-[#60CA8B]" : "text-[#E34F52]"
                )}
              >
                {formatCurrency(vault.copiers)}
              </p>
              <p
                className={cn(
                  "h-fit rounded-full px-2 py-0.5 text-sm",
                  vault.roi > 0
                    ? "bg-[#60CA8B]/10 text-[#60CA8B]"
                    : "bg-[#E34F52]/10 text-[#E34F52]"
                )}
              >
                {formatPercentage(vault.roi)}
              </p>
            </div>
            <p className="text-[#ABAEB9]">Unrealized PnL</p>
          </Wrapper>

          <Wrapper>
            <p className="text-lg font-bold">{formatPercentage(vault.win_rate)}</p>
            <p className="text-[#ABAEB9]">Win Rate</p>
          </Wrapper>
          <Wrapper>
            <p className="text-lg font-bold">{formatCurrency(vault.tvl, { abbreviate: true })}</p>
            <p className="text-[#ABAEB9]">TVL</p>
          </Wrapper>
          <Wrapper>
            <p className="text-lg font-bold">{formatAmount(vault.copiers, { decimals: 0 })}</p>
            <p className="text-[#ABAEB9]">Copiers</p>
          </Wrapper>
        </div>
      </section>

      <section className="flex min-h-0 flex-1 flex-col">
        <MainTab
          activeTab={activeTab}
          className="mb-3 ml-4 w-fit"
          onChange={(val) => setParams({ activeTab: val })}
          tabs={[
            { label: "Wallets", value: "wallets" },
            { label: "Token Performance", value: "tokenPerformance" },
            { label: "Vault Stats", value: "stats" },
          ]}
        />

        {activeTab === "wallets" ? <WalletsTable /> : <></>}
      </section>
    </div>
  )
}

export default StrategyAddressPage
