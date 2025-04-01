"use client"

import React, { useState } from "react"
import { ArrowUpRight } from "lucide-react"

import { useCurrencyFormatter } from "@shotgun/hooks"

import TradeChart from "../../_components/TradeChart"
import { Image, Separator } from "../../../../components/ui"
import { Sheet, SheetContent, SheetTitle } from "../../../../components/ui/Sheet"
import LiquidationBar from "~/components/LiquidationBar"
import MainTab from "~/components/MainTab"
import { EntryCell } from "~/components/tableCells"

import { PROTOCOLS } from "@shotgun/constants/protocols"
import { Trade } from "@shotgun/types"
import { cn, getTimeDifference } from "@shotgun/utils"
import { formatAddress, formatAmount, formatPercentage } from "@shotgun/utils/format"

import { useIsDesktop } from "~/context/ScreenWidthProvider"
import TradeActionsTable from "./TradeActionsTable"

const Wrapper = ({ children }: { children: React.ReactNode }) => (
  <div className="flex flex-1 flex-col gap-2 text-muted-foreground">{children}</div>
)

const tabs = ["Trade Details", "Trade History"] as const
type Tab = (typeof tabs)[number]

interface Props {
  trade: Trade
  isOpen: boolean
  onClose: () => void
}

const PerpsTradeDetailsSheet = ({ trade, isOpen, onClose }: Props) => {
  const [activeTab, setActiveTab] = useState<Tab>("Trade Details")

  const isDesktop = useIsDesktop()
  const { formatCurrency } = useCurrencyFormatter()

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent side={isDesktop ? "right" : "bottom"} className="h-[92%] lg:h-full">
        <div className="flex size-full flex-col">
          <SheetTitle>Trade Details</SheetTitle>

          {/* <div>
            {perpsAllTimeStatsQuery.isLoading ? (
              <Skeleton className="flex size-10 rounded-full" />
            ) : (
              <UserAvatar
                size={32}
                address={address}
                volume={perpsAllTimeStatsQuery.data?.avg_volume ?? 0} // TODO: remove this
                hasOpenTrade={perpsAllTimeStatsQuery.data?.has_open_trade ?? false}
              />
            )}
          </div> */}

          <div className="flex items-center justify-between border-y border-white/[0.03] px-4 py-2">
            <EntryCell trade={trade} />

            <div className="flex gap-1">
              <p className="text-muted-foreground">
                Price 24h: {formatCurrency(trade.index_token.price)}
              </p>

              <p
                className={cn(
                  "mr-1",
                  trade.index_token.price_24h_change > 0 ? "text-[#94EEB9]" : "text-[#F47180]"
                )}
              >
                {"(" + formatPercentage(trade.index_token.price_24h_change) + ")"}
              </p>
            </div>
          </div>

          <TradeChart trade={trade} />

          <MainTab
            role="trade-sheet-tab"
            className="mt-2 border-b border-white/[0.03]"
            activeTab={activeTab}
            onChange={setActiveTab}
            tabs={tabs.map((tab) => ({ value: tab, label: tab }))}
          />

          {activeTab === "Trade Details" ? (
            <div className="custom-scrollbar flex flex-col gap-3 overflow-auto px-4 py-5">
              <div className="flex gap-3">
                <Wrapper>
                  <p>Leverage</p>
                  <p>{formatAmount(trade.leverage)}x</p>
                </Wrapper>
                <Wrapper>
                  <p>Liquidation Price</p>
                  <div className="flex items-center gap-2">
                    <LiquidationBar data={trade} />
                    <p>{formatCurrency(trade.liquidation_price)}</p>
                  </div>
                </Wrapper>
              </div>

              <Separator />

              <div className="flex gap-3">
                <Wrapper>
                  <p>Total Size</p>
                  <p>{formatCurrency(trade.size)}</p>
                </Wrapper>

                <Wrapper>
                  <p>Collateral</p>
                  <p>{formatCurrency(trade.collateral)}</p>
                </Wrapper>
              </div>

              <div className="flex gap-3">
                <Wrapper>
                  <p>Entry Price</p>
                  <p>{formatCurrency(trade.entry_price, { precision: 2 })}</p>
                </Wrapper>

                <Wrapper>
                  <p>Average Price</p>
                  <p>{formatCurrency(trade.average_price, { precision: 2 })}</p>
                </Wrapper>
              </div>

              <Separator />

              <div className="flex gap-3">
                <Wrapper>
                  <p>Fees</p>
                  <p>{formatCurrency(trade.fee)}</p>
                </Wrapper>

                {!!trade.funding && (
                  <Wrapper>
                    <p>Funding</p>
                    <p>{formatCurrency(trade.funding)}</p>
                  </Wrapper>
                )}
              </div>
              <Separator />

              <div className="flex gap-3">
                <Wrapper>
                  <p>Duration</p>
                  <p>{getTimeDifference(trade.open_block_time)}</p>
                </Wrapper>

                <Wrapper>
                  <p>Token</p>

                  <a
                    href={`https://arbiscan.io/address/${trade.wallet_address}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center gap-1 lg:gap-2"
                  >
                    <Image
                      alt=""
                      src={PROTOCOLS[trade.protocol].image}
                      className="size-4 rounded-full border border-border"
                    />
                    <p className="text-[#5689D6] underline">
                      {formatAddress(trade.wallet_address)}
                    </p>
                    <ArrowUpRight className="size-3 text-muted-foreground" />
                  </a>
                </Wrapper>
              </div>
            </div>
          ) : (
            <TradeActionsTable tradeId={trade.id} />
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}

export default PerpsTradeDetailsSheet
