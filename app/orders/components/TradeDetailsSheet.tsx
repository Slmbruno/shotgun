"use client"

import React, { useMemo, useState } from "react"
import { ArrowUpRight, Clock, FileText } from "lucide-react"

import { useCurrencyFormatter, useIsDesktop } from "../../../hooks"
import { useTradeTimeSeries } from "../hooks"

import { Image, Separator } from "../../../components/ui"
import { Sheet, SheetContent, SheetTitle } from "../../../components/ui/Sheet"
import { LiquidationCell } from "~/components/tableCells"

import { TimeSeriesEvents } from "~/types/timeSeries"
import { PROTOCOLS } from "../../../constants/protocols"
import { Trade, TradeStatus } from "../../../types"
import { cn, getTimeDifference } from "../../../utils"
import { formatAddress, formatAmount, formatPercentage } from "../../../utils/format"
import { TimeSeriesMap } from "../../../utils/timeSeries"
import TradeActionsTable from "./TradeActionsTable"
import TradeChart from "./TradeChart"

type TabButtonProps = {
  active: boolean
} & React.ButtonHTMLAttributes<HTMLButtonElement>

const TabButton = ({ active, children, ...props }: TabButtonProps) => {
  return (
    <button
      {...props}
      className={cn(
        "flex w-full items-center justify-center gap-1.5 border-b border-background-surface1 px-3 py-2 lg:py-3",
        active ? "border-primary text-primary" : "border-transparent"
      )}
    >
      {children}
    </button>
  )
}

const Wrapper = ({ children }: { children: React.ReactNode }) => (
  <div className="flex items-center justify-between py-2">{children}</div>
)

interface Props {
  trade: Trade
  isOpen: boolean
  onClose: () => void
}

const TradeDetailsSheet = ({ trade, isOpen, onClose }: Props) => {
  const [activeTab, setActiveTab] = useState<"Trade Details" | "Trade History">("Trade Details")

  const isDesktop = useIsDesktop()
  const { formatCurrency } = useCurrencyFormatter()

  const { data, isLoading } = useTradeTimeSeries(trade.id)

  const { timeSeriesData, timeSeriesEvents } = useMemo(() => {
    if (!data || isLoading)
      return {
        timeSeriesData: [],
        timeSeriesEvents: [],
      }

    const mapSeriesData = (data: {
      [x: string]: {
        pnl: number
        roi: number
      }
    }): TimeSeriesMap => {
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
        y: data.timeseries[timestamp].pnl,
        stats: entry,
      }))

    return {
      timeSeriesData: mapSeriesData(data.timeseries),
      timeSeriesEvents: mapEventData(data.events),
    }
  }, [data, isLoading])
  console.log(trade.index_token)
  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent side={isDesktop ? "right" : "bottom"} className="h-[92%] lg:h-full">
        <div className="flex size-full flex-col">
          <SheetTitle>Trade Details</SheetTitle>

          <div className="flex items-center justify-between border-y border-border-background px-4 py-2">
            <div className="flex items-center gap-[10px] text-base">
              <p className={cn(trade.is_long ? "text-[#80C69A]" : "text-[#E57070]")}>
                {trade.is_long ? "LONG" : "SHORT"}
              </p>

              <Separator orientation="vertical" />
              <div className="flex items-center gap-2">
                <Image
                  alt=""
                  className="size-4 rounded-full border border-border"
                  src={trade.index_token.image || ""}
                />
                <p>{trade.index_token.denom}</p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 lg:gap-2">
              <p className="text-text-muted">Status</p>
              <div
                className={cn(
                  "size-2 shrink-0 rounded-full lg:size-3",
                  trade.status === TradeStatus.OPEN
                    ? "bg-[#80C69A]"
                    : trade.status === TradeStatus.LIQUIDATED
                      ? "bg-[#E57070]"
                      : "bg-text-muted"
                )}
              />
              <p
                className={cn(
                  "text-xs lg:text-base",
                  trade.status === TradeStatus.OPEN
                    ? "text-[#80C69A]"
                    : trade.status === TradeStatus.LIQUIDATED
                      ? "text-[#E57070]"
                      : "text-text-muted"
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

          <div className="flex border-t border-border-background bg-background-surface1">
            <TabButton
              active={activeTab === "Trade Details"}
              onClick={() => setActiveTab("Trade Details")}
            >
              <FileText className="size-4" />
              Trade Details
            </TabButton>
            <TabButton
              active={activeTab === "Trade History"}
              onClick={() => setActiveTab("Trade History")}
            >
              <Clock className="size-4" />
              Trade History
            </TabButton>
          </div>

          {activeTab === "Trade Details" ? (
            <div className="custom-scrollbar overflow-auto border-t border-border-background px-4 py-2 lg:px-6 lg:py-3">
              <Wrapper>
                <p className="text-text-secondary">Current Price ({trade.index_token.denom})</p>
                <div className="flex gap-1">
                  <p
                    className={cn(
                      "mr-1",
                      trade.index_token.price_24h_change > 0 ? "text-[#80C69A]" : "text-[#E57070]"
                    )}
                  >
                    {"(" + formatPercentage(trade.index_token.price_24h_change) + ")"}
                  </p>
                  <p>{formatCurrency(trade.index_token.price)}</p>
                </div>
              </Wrapper>

              {trade.status === TradeStatus.OPEN && (
                <Wrapper>
                  <p className="text-text-secondaryx whitespace-nowrap">Liquidation Price</p>
                  <div>
                    <LiquidationCell data={trade} />
                  </div>
                </Wrapper>
              )}
              <Wrapper>
                <p className="text-text-secondary">Entry Price</p>
                <p>{formatCurrency(trade.actions[0].price, { precision: 2 })}</p>
              </Wrapper>
              <Wrapper>
                <p className="text-text-secondary">Average Price</p>
                <p>{formatCurrency(trade.average_price, { precision: 2 })}</p>
              </Wrapper>

              <Separator className="my-1.5" />

              <Wrapper>
                <p className="text-text-secondary">Total Size</p>
                <p>{formatCurrency(trade.size)}</p>
              </Wrapper>
              <Wrapper>
                <p className="text-text-secondary">Leverage</p>
                <p>{formatAmount(trade.leverage)}x</p>
              </Wrapper>
              <Wrapper>
                <p className="text-text-secondary">Collateral</p>
                <p>{formatCurrency(trade.collateral)}</p>
              </Wrapper>
              <Wrapper>
                <p className="text-text-secondary">Fees</p>
                <p>{formatCurrency(trade.fee)}</p>
              </Wrapper>

              {!!trade.funding && (
                <Wrapper>
                  <p className="text-text-secondary">Funding</p>
                  <p className={cn(trade.funding > 0 ? "text-[#80C69A]" : "text-[#E57070]")}>
                    {formatCurrency(trade.funding)}
                  </p>
                </Wrapper>
              )}

              <Separator className="my-1.5" />

              <Wrapper>
                <p className="text-text-secondary">Duration</p>
                <p>{getTimeDifference(trade.open_block_time)}</p>
              </Wrapper>
              <Wrapper>
                <p className="text-text-secondary">Trader</p>

                <a
                  href={`/traders/${trade.wallet_address}`}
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
                  <ArrowUpRight className="size-3 text-text-muted" />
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

export default TradeDetailsSheet
