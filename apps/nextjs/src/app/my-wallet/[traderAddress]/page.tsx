"use client"

import React, { useEffect, useMemo, useState } from "react"
import Head from "next/head"
import Image from "next/image"
import { useParams } from "next/navigation"
import { Edit, OctagonX, Share2 } from "lucide-react"
import { parseAsStringEnum, useQueryStates } from "nuqs"

import { useCurrencyFormatter } from "../../../hooks"
import { useTierStatsQuery, useTraderTradesQuery } from "@shotgun/hooks/perps"
import { useTraderActivityFeedQuery } from "~/app/(traders)/perps/_hooks"
import { apiBaseUrl } from "~/hooks/useCurrenciesApi"

import { Tooltip, TooltipContent, TooltipTrigger } from "../../../components/ui/Tooltip"
import ActivityTable from "./_components/ActivityTable"
import HoldingsTable from "./_components/HoldingsTable"
import RecentPnLTable from "./_components/RecentPnLTable"
import DepositDialog from "~/app/(account)/_components/DepositDialog"
import WalletSettingsSheet from "~/app/(account)/manage-wallets/_components/WalletSettingsSheet"
import { ActivityFeed } from "~/app/(traders)/perps/_components"
import CopiersTable from "~/app/(traders)/perps/_components/CopiersTable"
import MainTab from "~/app/(traders)/perps/_components/MainTab"
import CopyTradeSheet from "~/app/(traders)/perps/[address]/_components/CopyTradeSheet"
import OpenOrdersTable from "~/app/(traders)/perps/[address]/_components/OpenOrdersTable"
import OrdersHistoryTable from "~/app/(traders)/perps/[address]/_components/OrdersHistoryTable"
import TraderStats from "~/app/(traders)/perps/[address]/_components/TraderOverview"
import SpotStats from "~/app/(traders)/spots/[address]/_components/SpotStats"
import TokenPerformanceTable from "~/app/(traders)/spots/[address]/_components/TokenPerformanceTable"
import TradeActivityTable from "~/app/(traders)/spots/[address]/_components/TradeActivityTable"
import { FeatureEnabled } from "~/components/FeatureEnabled"
import Identicon from "~/components/Identicon"
import Loader from "~/components/Loader"
import { Button, Skeleton, TabSwitch } from "~/components/ui"
import CopyButton from "~/components/ui/CopyButton"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/Select"

import { PROTOCOLS } from "@shotgun/constants/protocols"
import { Tier, tierLabelMap, TradeStatus } from "@shotgun/types"
import { cn, getEllapsedTime } from "@shotgun/utils"
import { formatAddress } from "@shotgun/utils/format"

import { getTraderTag } from "~/app/(traders)/perps/[address]/utils"
import { envEnabledProtocols } from "~/constants/protocols"
import { env } from "~/env"
import { useAccountStore } from "~/stores"
import { copyClipboard } from "~/utils"

const spotTabs = [
  "Copy Trade",
  "Copy Trade Activity",
  "Token Performance",
  "Trader Activity",
  "Deposit/Widthrawal History",
]
type SpotTab = (typeof spotTabs)[number]

if (env.NEXT_PUBLIC_DEV_ENV === "true") {
  spotTabs.push("Trader Stats", "Related Wallets")
}

const perpTabs = [
  "Copy Trade",
  "Open Orders",
  "Copy Trade Activity",
  "Recent PnL",
  "Holdings",
  "Activity",
  "Deposit/Widthrawal History",
]

if (env.NEXT_PUBLIC_DEV_ENV === "true") {
  perpTabs.push("Trader Stats", "Activity Feed", "Transactions", "Related Wallets")
}

type PerpTab = (typeof perpTabs)[number]

const MyWalletPage = () => {
  const [perpsTab, setPerpsTab] = useState<"Perps" | "Spot">("Perps")

  const [activeTab, setActiveTab] = useState<PerpTab | SpotTab | null>(null)

  const [{ protocol, tier }, setParams] = useQueryStates({
    protocol: parseAsStringEnum(envEnabledProtocols),
    tier: parseAsStringEnum(Object.values(Tier)).withDefault(Tier.WEEK),
  })

  const lastSeen = useAccountStore((s) => s.lastSeenTraders)

  const { traderAddress } = useParams<{ traderAddress: string }>()

  const activityFeedQuery = useTraderActivityFeedQuery(traderAddress, 10, protocol)
  const aggregatedTierStatsQuery = useTierStatsQuery(apiBaseUrl, {
    address: traderAddress,
    protocol: null,
    tier: Tier.ALL_TIME,
  })

  const availableProtocols = envEnabledProtocols.filter((entry) =>
    aggregatedTierStatsQuery.data?.protocols.includes(entry)
  )

  const { data: tableData, isLoading } = useTraderTradesQuery(apiBaseUrl, {
    address: traderAddress,
    protocol,
  })

  const wallets = useAccountStore((s) => s.wallets)

  const myWallet = useMemo(
    () => wallets.find((w) => w.address === traderAddress),
    [traderAddress, wallets]
  )

  const { formatCurrency } = useCurrencyFormatter()

  useEffect(() => {
    if (!isLoading && tableData) {
      setActiveTab(
        tableData.filter((e) => e.status === TradeStatus.OPEN).length > 0
          ? "Open Orders"
          : "Copy Trade Activity"
      )
    }
  }, [isLoading, tableData])

  const renderPerpsContent = () => {
    if (!activeTab) return <Loader className="grid size-full place-content-center" />

    if (activeTab === "Copy Trade") {
      return <CopiersTable />
    }

    if (activeTab === "Recent PnL") return <RecentPnLTable />
    if (activeTab === "Holdings") return <HoldingsTable />
    if (activeTab === "Activity") return <ActivityTable />
    if (activeTab === "Open Orders") {
      return <OpenOrdersTable address={traderAddress} protocol={protocol} />
    }
    if (activeTab === "Copy Trade Activity") {
      return <OrdersHistoryTable address={traderAddress} protocol={protocol} />
    }
    if (activeTab === "Activity Feed") {
      return (
        <ActivityFeed
          data={activityFeedQuery.data}
          isLoading={activityFeedQuery.isLoading}
          className="rounded-lg bg-white/[0.02]"
        />
      )
    }

    return (
      <div className="grid size-full place-content-center rounded-lg bg-white/[0.02] text-text-muted">
        Unavailable
      </div>
    )
  }

  const renderSpotContent = () => {
    if (activeTab === "Copy Trade") {
      return <CopiersTable />
    }
    if (activeTab === "Token Performance") {
      return <TokenPerformanceTable address={traderAddress} />
    }

    if (activeTab === "Trader Activity") {
      return <TradeActivityTable />
    }

    return (
      <div className="grid size-full place-content-center rounded-lg bg-white/[0.02] text-text-muted">
        Unavailable
      </div>
    )
  }

  return (
    <div className="flex size-full flex-col p-6">
      <Head>
        <title>{formatAddress(traderAddress)}</title>
      </Head>

      <div className="mb-4 flex items-center justify-between gap-20">
        <div>
          <div className="flex items-center gap-3 truncate">
            <Identicon string={traderAddress} size={24} />

            <div className="flex items-center gap-2 truncate">
              <p className="truncate text-base">
                {/* //TODO */}
                {myWallet?.name !== "" ? myWallet?.name : formatAddress(myWallet.address || "")}
              </p>
              <p className="text-xs text-[#777E8C]">({formatAddress(traderAddress)})</p>
            </div>

            {aggregatedTierStatsQuery.isLoading ? (
              <Skeleton className="flex size-4 rounded-full" />
            ) : (
              getTraderTag(aggregatedTierStatsQuery.data?.avg_volume ?? 0)
            )}

            <div className="mr-1 h-4 w-px bg-border-secondary" />

            {(env.NEXT_PUBLIC_DEV_ENV === "true" || myWallet) && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <button>
                    <Edit size={16} className="stroke-white/30 group-hover:stroke-text" />
                  </button>
                </TooltipTrigger>

                <TooltipContent>
                  <p>Edit</p>
                </TooltipContent>
              </Tooltip>
            )}

            <CopyButton text={traderAddress} size={16} />

            <Tooltip>
              <TooltipTrigger asChild>
                <button onClick={() => copyClipboard(window.location.href)}>
                  <Share2 size={16} className="stroke-white/30 group-hover:stroke-text" />
                </button>
              </TooltipTrigger>

              <TooltipContent>
                <p>Share</p>
              </TooltipContent>
            </Tooltip>

            <WalletSettingsSheet />

            <FeatureEnabled featureFlag="DEV_ENV">
              <Tooltip>
                <TooltipTrigger asChild>
                  <button>
                    <OctagonX size={16} className="stroke-white/30 group-hover:stroke-text" />
                  </button>
                </TooltipTrigger>

                <TooltipContent>
                  <p>Blacklist</p>
                </TooltipContent>
              </Tooltip>
            </FeatureEnabled>

            <div className="relative flex items-center">
              {availableProtocols.map((entry, index) => (
                <button
                  key={index}
                  className="size-6 cursor-pointer disabled:pointer-events-none"
                  name="size-6 cursor-pointer disabled:pointer-events-none"
                  disabled={availableProtocols.length === 1}
                  onClick={() => setParams({ protocol: protocol !== entry ? entry : null })}
                >
                  <Image
                    key={index}
                    alt="icon"
                    width={28}
                    height={28}
                    src={PROTOCOLS[entry].image}
                    className={cn(
                      "size-6 shrink-0 rounded-full bg-black transition-all hover:scale-110",
                      protocol === entry ? "border-primary" : "border-border",
                      { "-ml-2": index > 0 }
                    )}
                  />
                </button>
              ))}
            </div>

            <Select defaultValue={tier} onValueChange={(val) => setParams({ tier: val as Tier })}>
              <SelectTrigger size="sm" className="lg:w-24">
                <SelectValue placeholder="Sort By" />
              </SelectTrigger>
              <SelectContent>
                {Object.values(Tier).map((entry) => (
                  <SelectItem key={entry} value={entry}>
                    {tierLabelMap[entry]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="mt-4 w-fit">
            <TabSwitch
              role="perps"
              activeTab={perpsTab}
              onChange={setPerpsTab}
              tabs={[
                { value: "Perps", label: "Perps" },
                { value: "Spot", label: "Spot" },
              ]}
            />
          </div>
        </div>

        {myWallet && (
          <FeatureEnabled featureFlag="QA_TESTING">
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-3">
                <p className="text-4xl font-bold">{formatCurrency(123.23)}</p>
                <div className="text-base">
                  <p>Remaining in wallet</p>
                  <p>USDC deposited on Arbitrum</p>
                </div>
              </div>

              <div className="flex w-full gap-4">
                <DepositDialog />
                <Button className="w-full" variant="outline">
                  Withdraw
                </Button>
              </div>
            </div>
          </FeatureEnabled>
        )}

        <div className="flex items-center gap-4">
          {lastSeen[traderAddress] && env.NEXT_PUBLIC_DEV_ENV === "true" && (
            <p className="text-nowrap text-text-muted">
              Last seen {getEllapsedTime(lastSeen[traderAddress])}
            </p>
          )}

          <FeatureEnabled featureFlag="QA_TESTING">
            <CopyTradeSheet>
              <button className="rounded-md border border-[#7C95F0] bg-[#7C95F0]/5 px-2 py-[5px] text-[#7C95F0] hover:bg-[#7C95F0]/10">
                {myWallet ? "Create Copy Trade" : "COPY TRADER"}
              </button>
            </CopyTradeSheet>
          </FeatureEnabled>
        </div>
      </div>

      {perpsTab === "Perps" ? (
        <TraderStats address={traderAddress} protocol={protocol} tier={tier} />
      ) : (
        <SpotStats address={traderAddress} protocol={protocol} tier={tier} />
      )}

      <div className="flex items-center justify-between">
        <MainTab
          role="trader-tab"
          className="mb-3 ml-4 w-fit"
          activeTab={activeTab}
          onChange={setActiveTab}
          tabs={
            perpsTab === "Perps"
              ? perpTabs.map((tab) => ({ value: tab, label: tab }))
              : spotTabs.map((tab) => ({ value: tab, label: tab }))
          }
        />

        <Button variant="outline">Filters</Button>
      </div>

      <div className="flex min-h-0 flex-1 gap-6">
        {perpsTab === "Perps" ? renderPerpsContent() : renderSpotContent()}
      </div>
    </div>
  )
}

export default MyWalletPage
