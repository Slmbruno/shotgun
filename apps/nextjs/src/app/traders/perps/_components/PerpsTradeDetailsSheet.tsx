"use client"

import React, { useState } from "react"
import { useParams } from "next/navigation"
import { ArrowUpRight, Skull } from "lucide-react"

import { useCurrencyFormatter } from "@shotgun/hooks"

import TradeChart from "../../_components/TradeChart"
import { Image, Separator } from "../../../../components/ui"
import { Sheet, SheetContent, SheetDescription, SheetHeader } from "../../../../components/ui/Sheet"
import LiquidationBar from "~/components/LiquidationBar"
import MainTab from "~/components/MainTab"
import { EntryCell } from "~/components/tableCells"
import { Badge } from "~/components/ui/Badge"
import { DialogTitle } from "~/components/ui/Dialog"

import { PERPS_PROTOCOLS } from "@shotgun/constants/protocols"
import { Trade, TradeStatus } from "@shotgun/types"
import { PerpsProtocolKeys } from "@shotgun/types/protocols"
import { cn, getTimeDifference } from "@shotgun/utils"
import { formatAddress, formatAmount, formatPercentage } from "@shotgun/utils/format"

import { useIsDesktop } from "~/context/ScreenWidthProvider"
import TradeActionsTable from "./TradeActionsTable"

const Wrapper = ({ children }: { children: React.ReactNode }) => (
  <div className="flex flex-1 flex-col gap-2">{children}</div>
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

  const { protocol } = useParams<{ protocol: PerpsProtocolKeys }>()

  const isDesktop = useIsDesktop()
  const { formatCurrency } = useCurrencyFormatter()

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent side={isDesktop ? "right" : "bottom"} className="h-[92%] lg:h-full">
        <div className="flex size-full flex-col">
          <SheetHeader className="pt-4">
            <DialogTitle>Trade Details</DialogTitle>
            <SheetDescription />
          </SheetHeader>

          <div className="flex w-full justify-between border-y px-4 py-3">
            <div className="flex flex-col lg:flex-row lg:items-center lg:gap-2">
              <EntryCell trade={trade} />

              <div className="flex gap-1">
                <p className="text-foreground-tertiary">
                  Price 24h: {formatCurrency(trade.index_token.price)}
                </p>

                <p
                  className={cn(
                    "mr-1",
                    trade.index_token.price_24h_change > 0
                      ? "text-positive-foreground"
                      : "text-destructive-foreground"
                  )}
                >
                  {"(" + formatPercentage(trade.index_token.price_24h_change) + ")"}
                </p>
              </div>
            </div>

            {isOpen && (
              <div>
                <Badge variant="positive" size="sm" className="gap-1!">
                  <div className="bg-positive-foreground size-3 rounded-full" />
                  Live
                </Badge>
              </div>
            )}
          </div>

          <TradeChart trade={trade} />

          <MainTab
            role="perps-trade-details-sheet-tab"
            className="mt-2 border-b"
            activeTab={activeTab}
            onChange={setActiveTab}
            tabs={tabs.map((tab) => ({ value: tab, label: tab }))}
          />

          {activeTab === "Trade Details" ? (
            <div className="custom-scrollbar flex flex-col gap-3 overflow-auto px-4 py-5">
              <div className="flex gap-3">
                <Wrapper>
                  <p className="text-foreground-tertiary">Leverage</p>
                  {protocol === PerpsProtocolKeys.HYPERLIQUID ? (
                    <p>Cross</p>
                  ) : (
                    <p>{formatAmount(trade.leverage, { precision: 4 })}x</p>
                  )}
                </Wrapper>

                <Wrapper>
                  <p className="text-foreground-tertiary">Liquidation Price</p>
                  <div className="flex items-center gap-2">
                    {trade.status === TradeStatus.LIQUIDATED ? (
                      <Badge size="sm" variant="destructive">
                        <Skull className="size-3" />
                        Liquidated
                      </Badge>
                    ) : (
                      <>
                        <LiquidationBar data={trade} />
                        <p>{formatCurrency(trade.liquidation_price, { precision: 4 })}</p>
                      </>
                    )}
                  </div>
                </Wrapper>
              </div>

              <Separator />

              <div className="flex gap-3">
                <Wrapper>
                  <p className="text-foreground-tertiary">Total Size</p>
                  <p>{formatCurrency(trade.size, { precision: 4 })}</p>
                </Wrapper>

                <Wrapper>
                  <p className="text-foreground-tertiary">Collateral</p>
                  <p>{formatCurrency(trade.collateral, { precision: 4 })}</p>
                </Wrapper>
              </div>

              <div className="flex gap-3">
                <Wrapper>
                  <p className="text-foreground-tertiary">Entry Price</p>
                  <p>{formatCurrency(trade.entry_price, { precision: 4 })}</p>
                </Wrapper>

                <Wrapper>
                  <p className="text-foreground-tertiary">Average Price</p>
                  <p>{formatCurrency(trade.average_price, { precision: 4 })}</p>
                </Wrapper>
              </div>

              <Separator />

              <div className="flex gap-3">
                <Wrapper>
                  <p className="text-foreground-tertiary">Fees</p>
                  <p>{formatCurrency(trade.fee, { precision: 4 })}</p>
                </Wrapper>

                {!!trade.funding && (
                  <Wrapper>
                    <p className="text-foreground-tertiary">Funding</p>
                    <p>{formatCurrency(trade.funding, { precision: 4 })}</p>
                  </Wrapper>
                )}
              </div>
              <Separator />

              <div className="flex gap-3">
                <Wrapper>
                  <p className="text-foreground-tertiary">Duration</p>
                  <p>
                    {getTimeDifference(trade.open_block_time ?? 0, trade.close_block_time ?? 0)}
                  </p>
                </Wrapper>

                <Wrapper>
                  <p className="text-foreground-tertiary">Trader</p>

                  <a
                    href={`${PERPS_PROTOCOLS[trade.protocol].explorer}/address/${trade.wallet_address}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center gap-1 lg:gap-2"
                  >
                    <Image
                      alt=""
                      src={PERPS_PROTOCOLS[trade.protocol].image}
                      className="size-4 rounded-full"
                    />
                    <p className="underline">{formatAddress(trade.wallet_address)}</p>
                    <ArrowUpRight className="text-foreground-tertiary size-3" />
                  </a>
                </Wrapper>
              </div>
            </div>
          ) : (
            <TradeActionsTable trade={trade} />
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}

export default PerpsTradeDetailsSheet
