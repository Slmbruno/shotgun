"use client"

import React from "react"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { parseAsStringLiteral, useQueryStates } from "nuqs"

import { useCurrencyFormatter } from "@shotgun/hooks"

import WalletsTable from "./_components/WalletsTable"
import Identicon from "~/components/Identicon"
import MainTab from "~/components/MainTab"
import { Button } from "~/components/ui"
import { buttonVariants } from "~/components/ui/Button"

import { cn } from "@shotgun/utils"
import { formatAmount, formatPercentage } from "@shotgun/utils/format"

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
    <div className="flex size-full flex-col gap-6 px-6 pt-2 pb-6">
      <div className="flex justify-between">
        <div className="flex items-center gap-3 truncate">
          <Link href="/strategies" className={buttonVariants({ variant: "ghost", size: "icon" })}>
            <ArrowLeft className="size-5" />
          </Link>

          <Identicon string={vault.address} size={24} />

          <p className="truncate text-base">{vault.name}</p>

          <span className="rounded-full bg-[#ABAEB91A] px-2 py-0.5">5 Wallets</span>
        </div>
        <Button className="w-28">Copy</Button>
      </div>

      <section className="flex gap-4">
        <Wrapper>
          <p className="text-lg font-bold">{formatCurrency(vault.copiers)}</p>
          <p className="text-foreground-tertiary">Current Balance</p>
        </Wrapper>

        <Wrapper>
          <div className="flex items-center justify-between">
            <p
              className={cn(
                "text-lg font-bold",
                vault.roi > 0 ? "text-positive" : "text-destructive"
              )}
            >
              {formatCurrency(vault.copiers)}
            </p>
            <p
              className={cn(
                "h-fit rounded-full px-2 py-0.5 text-sm",
                vault.roi > 0
                  ? "bg-positive/10 text-positive"
                  : "bg-destructive/10 text-destructive"
              )}
            >
              {formatPercentage(vault.roi)}
            </p>
          </div>
          <p className="text-foreground-tertiary">Realized PnL</p>
        </Wrapper>

        <Wrapper>
          <div className="flex items-center justify-between">
            <p
              className={cn(
                "text-lg font-bold",
                vault.roi > 0 ? "text-positive" : "text-destructive"
              )}
            >
              {formatCurrency(vault.copiers)}
            </p>
            <p
              className={cn(
                "h-fit rounded-full px-2 py-0.5 text-sm",
                vault.roi > 0
                  ? "bg-positive/10 text-positive"
                  : "bg-destructive/10 text-destructive"
              )}
            >
              {formatPercentage(vault.roi)}
            </p>
          </div>
          <p className="text-foreground-tertiary">Unrealized PnL</p>
        </Wrapper>

        <Wrapper>
          <p className="text-lg font-bold">{formatPercentage(vault.win_rate)}</p>
          <p className="text-foreground-tertiary">Win Rate</p>
        </Wrapper>
        <Wrapper>
          <p className="text-lg font-bold">{formatCurrency(vault.tvl, { abbreviate: true })}</p>
          <p className="text-foreground-tertiary">TVL</p>
        </Wrapper>
        <Wrapper>
          <p className="text-lg font-bold">{formatAmount(vault.copiers)}</p>
          <p className="text-foreground-tertiary">Copiers</p>
        </Wrapper>
      </section>

      <section className="flex min-h-0 flex-1 flex-col">
        <MainTab
          activeTab={activeTab}
          role="strategy-details-tab"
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
