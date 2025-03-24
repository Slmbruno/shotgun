"use client"

import React, { useMemo, useState } from "react"
import { ArrowUpRight } from "lucide-react"

import { useCurrencyFormatter } from "@shotgun/hooks"
import { useTradeTimeSeries } from "@shotgun/hooks/perps"

import TradeChart from "../../_components/TradeChart"
import { Image, Separator } from "../../../../components/ui"
import { Sheet, SheetContent, SheetTitle } from "../../../../components/ui/Sheet"
import LiquidationBar from "~/components/LiquidationBar"
import MainTab from "~/components/MainTab"

import { PROTOCOLS } from "@shotgun/constants/protocols"
import { Trade, TradeStatus } from "@shotgun/types"
import { TimeSeriesEvents, TimeSeriesMap } from "@shotgun/types/timeSeries"
import { cn, getTimeDifference } from "@shotgun/utils"
import { formatAddress, formatAmount, formatPercentage } from "@shotgun/utils/format"

import { perpsApiBaseUrl } from "~/constants"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import TradeActionsTable from "./TradeActionsTable"

const Wrapper = ({ children }: { children: React.ReactNode }) => (
  <div className="flex items-center justify-between py-2">{children}</div>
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

  const { data, isLoading } = useTradeTimeSeries(perpsApiBaseUrl, { tradeId: trade.id })

  const { timeSeriesData, timeSeriesEvents } = useMemo(() => {
    if (isLoading || !data)
      return {
        timeSeriesData: [],
        timeSeriesEvents: [],
      }

    const mapSeriesData = (data: Record<string, { pnl: number; roi: number }>): TimeSeriesMap => {
      const timeSeriesData = Object.entries(data).map((entry) => ({
        x: new Date(Number(entry[0]) * 1000).getTime(),
        y: entry[1].pnl,
        value: entry[1].roi,
      }))

      return [{ data: timeSeriesData }]
    }

    const mapEventData = (events: TimeSeriesEvents) =>
      Object.entries(events).map(([timestamp, entry]) => ({
        x: timestamp,
        y: data.timeseries[timestamp]?.pnl ?? 0,
        stats: entry,
      }))

    return {
      timeSeriesData: mapSeriesData(data.timeseries),
      timeSeriesEvents: mapEventData(data.events),
    }
  }, [data, isLoading])

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent side={isDesktop ? "right" : "bottom"} className="h-[92%] lg:h-full">
        <div className="flex size-full flex-col">
          <SheetTitle>Trade Details</SheetTitle>

          <div className="flex items-center justify-between border-y border-border-background px-4 py-2">
            <div className="flex items-center gap-[10px] text-base">
              <p className={cn("font-bold", trade.is_long ? "text-[#60CA8B]" : "text-[#E9595C]")}>
                {trade.is_long ? "LONG" : "SHORT"}
              </p>

              <Separator orientation="vertical" className="h-2" />

              <div className="flex items-center gap-2">
                <Image
                  alt=""
                  className="size-4 rounded-full border border-border"
                  src={trade.index_token.image ?? ""}
                />
                <p className="font-bold">{trade.index_token.denom}</p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 lg:gap-2">
              <p className="text-[#777E8C]">Status</p>
              <div
                className={cn(
                  "size-2 shrink-0 rounded-full lg:size-3",
                  trade.status === TradeStatus.OPEN
                    ? "bg-[#60CA8B]"
                    : trade.status === TradeStatus.LIQUIDATED
                      ? "bg-[#E9595C]"
                      : "bg-muted-foreground"
                )}
              />
              <p
                className={cn(
                  "text-xs lg:text-base",
                  trade.status === TradeStatus.OPEN
                    ? "text-[#60CA8B]"
                    : trade.status === TradeStatus.LIQUIDATED
                      ? "text-[#E9595C]"
                      : "text-muted-foreground"
                )}
              >
                {trade.status === TradeStatus.OPEN
                  ? "OPEN"
                  : trade.status === TradeStatus.CLOSE
                    ? "CLOSED"
                    : "LIQUIDATED"}
              </p>
            </div>
          </div>

          <TradeChart
            data={timeSeriesData}
            isLoading={isLoading}
            tradeStatus={trade.status}
            eventsData={timeSeriesEvents}
          />

          <MainTab
            role="trade-sheet-tab"
            className="mt-2 border-b border-border-background"
            activeTab={activeTab}
            onChange={setActiveTab}
            tabs={tabs.map((tab) => ({ value: tab, label: tab }))}
          />

          {activeTab === "Trade Details" ? (
            <div className="custom-scrollbar overflow-auto px-4 py-2">
              <Wrapper>
                <p className="text-muted-foreground">Current Price ({trade.index_token.denom})</p>
                <div className="flex gap-1">
                  <p
                    className={cn(
                      "mr-1",
                      trade.index_token.price_24h_change > 0 ? "text-[#60CA8B]" : "text-[#E9595C]"
                    )}
                  >
                    {"(" + formatPercentage(trade.index_token.price_24h_change) + ")"}
                  </p>
                  <p>{formatCurrency(trade.index_token.price)}</p>
                </div>
              </Wrapper>

              {trade.status === TradeStatus.OPEN && (
                <Wrapper>
                  <p className="whitespace-nowrap text-muted-foreground">Liquidation Price</p>
                  <div className="flex items-center gap-1">
                    <LiquidationBar data={trade} />
                    <Separator orientation="vertical" />
                    <p>{formatCurrency(trade.liquidation_price)}</p>
                  </div>
                </Wrapper>
              )}
              <Wrapper>
                <p className="text-muted-foreground">Entry Price</p>
                <p>{formatCurrency(trade.entry_price, { precision: 2 })}</p>
              </Wrapper>

              <Wrapper>
                <p className="text-muted-foreground">Average Price</p>
                <p>{formatCurrency(trade.average_price, { precision: 2 })}</p>
              </Wrapper>

              <Separator className="my-1.5" />

              <Wrapper>
                <p className="text-muted-foreground">Total Size</p>
                <p>{formatCurrency(trade.size)}</p>
              </Wrapper>

              <Wrapper>
                <p className="text-muted-foreground">Leverage</p>
                <p>{formatAmount(trade.leverage)}x</p>
              </Wrapper>

              <Wrapper>
                <p className="text-muted-foreground">Collateral</p>
                <p>{formatCurrency(trade.collateral)}</p>
              </Wrapper>

              <Wrapper>
                <p className="text-muted-foreground">Fees</p>
                <p className="text-[#E9595C]">{formatCurrency(trade.fee)}</p>
              </Wrapper>

              {!!trade.funding && (
                <Wrapper>
                  <p className="text-muted-foreground">Funding</p>
                  <p className={cn(trade.funding > 0 ? "text-[#60CA8B]" : "text-[#E9595C]")}>
                    {formatCurrency(trade.funding)}
                  </p>
                </Wrapper>
              )}

              <Separator className="my-1.5" />

              <Wrapper>
                <p className="text-muted-foreground">Duration</p>
                <p>{getTimeDifference(trade.open_block_time)}</p>
              </Wrapper>

              <Wrapper>
                <p className="text-muted-foreground">Trader</p>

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
                  <p className="text-[#5689D6] underline">{formatAddress(trade.wallet_address)}</p>
                  <ArrowUpRight className="size-3 text-muted-foreground" />
                </a>
              </Wrapper>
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
