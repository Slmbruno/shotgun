"use client"

import { useState } from "react"
import Head from "next/head"
import { Settings } from "lucide-react"

import { useCurrencyFormatter, useMarketTokens } from "@shotgun/hooks"

import { StockChart } from "../_components"
import { Button, Image, Input, Slider, TabButton, TabSwitch } from "../../../components/ui"
import UnderlineTab from "../../../components/ui/UnderlineTab"
import { OrdersTable } from "~/app/(_qa-testing)/orders/_components"
import LoginDialog from "~/components/LoginDialog"

import { PerpsProtocolKeys } from "@shotgun/types/protocols"
import { formatAmount, formatPercentage } from "@shotgun/utils/format"
import { useAccountStore } from "@shotgun/zustand"

import { perpsApiBaseUrl } from "~/constants"
import { useIsDesktop } from "~/context/ScreenWidthProvider"

const tabs = ["Routes", "Order Book"] as const
type Tab = (typeof tabs)[number]

const tableTabs = ["Portfolio", "Current Orders", "Pending Orders", "History"] as const
type TableTab = (typeof tableTabs)[number]

const filterTabs = ["Protocol", "Limit", "Stop Market"] as const
type FilterTab = (typeof filterTabs)[number]

function Trade() {
  const [activeTab, setActiveTab] = useState<Tab>("Routes")
  const [filterTab, setFilterTab] = useState<FilterTab>("Protocol")
  const [activeTableTab, setActiveTableTab] = useState<TableTab>("Portfolio")

  const isDesktop = useIsDesktop()

  const { data: tokens } = useMarketTokens(perpsApiBaseUrl, PerpsProtocolKeys.GMX_V2)
  const { formatCurrency } = useCurrencyFormatter()

  const activeWallets = useAccountStore((s) => s.activeWallets)

  return (
    <div className="text-destructive-focus flex size-full">
      <Head>
        <title>Trade</title>
      </Head>

      <div className="custom-scrollbar flex h-full w-[80%] flex-col">
        <div className="flex h-[60%] flex-col">
          <div className="flex shrink-0 items-center gap-6 overflow-hidden px-5 py-[10px]">
            <p className="text-muted-foreground">Watchlist</p>

            {Object.values(tokens ?? {})
              .filter((t) => t.denom.length < 6)
              .map((token, index) => (
                <div key={index} className="flex items-center gap-1 text-xs">
                  <p className="text-muted-foreground">{token.denom}</p>
                  <p>{formatCurrency(token.price)}</p>
                </div>
              ))}
          </div>

          <div className="border-border-background flex shrink-0 items-center gap-6 overflow-hidden border-y px-5 py-[10px]">
            <Button variant="outline">ETH - PERPS</Button>
            <p>
              <span className="text-muted-foreground">Price: </span>
              {formatCurrency(3604.543)}
            </p>
            <p>
              <span className="text-muted-foreground">Total Open Interest: </span>
              {formatCurrency(3892411.43)}
            </p>
            <p>
              <span className="text-muted-foreground">Funding Rate: </span>
              <span className="text-destructive-light">{formatPercentage(-12.42)}</span>
            </p>
            <p>
              <span className="text-muted-foreground">Protocol: </span>Hyperliquid
            </p>
          </div>

          <div className="flex h-full">
            <StockChart />

            <div className="border-border-background flex h-full w-[30%] flex-col border-b border-l">
              <div className="border-border-background flex gap-2 border-b p-3">
                {tabs.map((tab) => (
                  <TabButton key={tab} active={activeTab === tab} onClick={() => setActiveTab(tab)}>
                    {tab}
                  </TabButton>
                ))}
              </div>

              <div></div>
            </div>
          </div>
        </div>

        <div className="flex h-[40%] flex-col">
          <div className="flex justify-between px-4 py-[10px]">
            <TabSwitch
              role="tableTabs"
              size="lg"
              className="w-fit shrink-0"
              activeTab={activeTableTab}
              tabs={tableTabs.map((tab) => ({ value: tab, label: tab }))}
              onChange={setActiveTableTab}
            />

            <Button className="grid place-content-center p-[10px]!" variant="outline">
              <Settings size={16} className="stroke-text-secondary" />
            </Button>
          </div>

          {activeWallets.length > 0 ? (
            <OrdersTable withFilters={false} />
          ) : (
            <div className="border-border-background grid h-full place-content-center border-t">
              <LoginDialog />
            </div>
          )}
        </div>
      </div>

      {isDesktop && (
        <div className="border-border-background flex h-full w-[20%] flex-col border-l">
          <div className="bg-background-surface flex justify-center gap-2 p-3">
            <Image alt="" className="border-border size-4 rounded-full border" />
            <p className="text-primary font-semibold">Hyperliquid</p>
          </div>

          <div className="flex justify-center gap-2 px-4 py-3">
            <button className="border-primary w-full rounded-full border px-3 py-2 font-semibold">
              BUY/LONG
            </button>
            <button className="border-border w-full rounded-full border px-3 py-2 font-semibold">
              SELL/SHORT
            </button>
          </div>

          <UnderlineTab
            activeTab={filterTab}
            onChange={setFilterTab}
            tabs={filterTabs.map((tab) => ({ value: tab, label: tab }))}
          />

          <div className="bg-background-surface flex flex-col gap-2 p-3">
            <div className="flex justify-between">
              <p className="text-muted-foreground">Available to trade</p>
              <p>{formatCurrency(0)}</p>
            </div>
            <div className="flex justify-between">
              <p className="text-muted-foreground">Current Position</p>
              <p>{formatAmount(0)} ETH</p>
            </div>
          </div>

          <div className="flex flex-col gap-3 px-4 py-3">
            <p>Price</p>
            <Input />
          </div>
          <div className="flex flex-col gap-3 px-4 py-3">
            <p>Amount</p>
            <Input />
          </div>
          <div className="flex flex-col gap-3 px-4 py-3">
            <p>Order Size</p>
            <Input />
          </div>
          <div className="flex flex-col gap-3 px-4 py-3">
            <p>Leverage</p>
            <div className="flex items-center gap-4">
              <Input />

              <div className="w-full">
                <Slider defaultValue={[33]} max={100} step={1} />

                <div className="mt-1 flex justify-between">
                  <p className="text-muted-foreground text-xs">0x</p>
                  <p className="text-primary text-xs">50x</p>
                </div>
              </div>
            </div>
            <div className="border-border-background border-t p-4">
              <Button className="w-full">Enter Amount</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Trade
