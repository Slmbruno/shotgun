"use client"

import React from "react"
import { Users } from "lucide-react"
import { parseAsStringLiteral, useQueryStates } from "nuqs"

import { useCurrencyFormatter } from "@shotgun/hooks"

import VaultsTable from "./_components/VaultsTable"
import { FeatureEnabled } from "~/components/FeatureEnabled"
import Identicon from "~/components/Identicon"
import MainTab from "~/components/MainTab"
import { Button } from "~/components/ui"

import { cn } from "@shotgun/utils"
import { formatPercentage } from "@shotgun/utils/format"

import vaults from "./mockdata.json"
import { Vault } from "./types"

const tabs = ["allVaults", "myVaults"] as const

type Props = { vault: Vault }

const StrategyCard = ({ vault }: Props) => {
  const { formatCurrency } = useCurrencyFormatter()

  return (
    <div className="flex flex-1 flex-col gap-4 rounded-2xl bg-white/[0.02] p-4">
      <div className="flex gap-2">
        <Identicon string={vault.address} size={40} />
        <div>
          <p className="text-base">{vault.name}</p>
          <div className="flex items-center gap-1">
            <Users size={12} className="stroke-[#5A5C65]" />
            <p className="text-foreground-tertiary">{vault.copiers} Copiers</p>
          </div>
        </div>
      </div>

      <div>
        <p>PnL</p>
        <div className="flex items-center gap-2 font-bold">
          <p className={cn("text-2xl", vault.pnl > 0 ? "text-positive" : "text-destructive")}>
            {formatCurrency(vault.pnl, { abbreviate: true })}
          </p>
          <span
            className={cn(
              "h-fit rounded-full px-2 py-0.5 text-sm",
              vault.roi > 0 ? "bg-positive/10 text-positive" : "bg-destructive/10 text-destructive"
            )}
          >
            ROI: {formatPercentage(vault.roi)}
          </span>
        </div>
      </div>

      <div className="flex w-full gap-2">
        <div className="flex-1">
          <p className="text-foreground-tertiary text-xs">TVL</p>
          <p className="font-bold">{formatCurrency(vault.tvl, { abbreviate: true })}</p>
        </div>
        <div className="flex-1">
          <p className="text-foreground-tertiary text-xs">WIN RATE</p>
          <p className="font-bold">{formatPercentage(vault.win_rate)}</p>
        </div>
        <div className="flex-1">
          <p className="text-foreground-tertiary text-xs">RUNTIME</p>
          <p className="font-bold">{vault.runtime}d</p>
        </div>
      </div>

      <FeatureEnabled featureFlag="QA_TESTING">
        <Button>Copy</Button>
      </FeatureEnabled>
    </div>
  )
}

const StrategiesPage = () => {
  const [{ activeTab }, setParams] = useQueryStates({
    activeTab: parseAsStringLiteral(tabs).withDefault("allVaults"),
  })

  return (
    <div className="flex size-full flex-col gap-6 px-6 pt-2 pb-6">
      <section>
        <h2 className="mb-4 font-bold">Most Popular Vaults</h2>

        <div className="flex gap-4">
          {vaults.slice(0, 4).map((vault, index) => (
            <StrategyCard vault={vault} key={index} />
          ))}
        </div>
      </section>

      <section className="flex min-h-0 flex-1 flex-col">
        <MainTab
          activeTab={activeTab}
          role="strategies-nav-tab"
          className="mb-3 ml-4 w-fit"
          onChange={(val) => setParams({ activeTab: val })}
          tabs={[
            { label: "All Vaults", value: "allVaults" },
            { label: "My Vaults", value: "myVaults" },
          ]}
        />

        {activeTab === "allVaults" ? <VaultsTable /> : <></>}
      </section>
    </div>
  )
}

export default StrategiesPage
