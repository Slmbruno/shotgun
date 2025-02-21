"use client"

import React, { useMemo, useState } from "react"
import { ArrowUpRight } from "lucide-react"

import { useTradeTimeSeries } from "@shotgun/hooks/perps"
import { useCurrencyFormatter, useIsDesktop } from "~/hooks"

import BuySellDialog from "~/app/(traders)/_components/BuySellDialog"
import { FeatureEnabled } from "~/components/FeatureEnabled"
import Identicon from "~/components/Identicon"
import MainTab from "~/components/MainTab"
import { Image, Separator } from "~/components/ui"
import { DialogTitle } from "~/components/ui/Dialog"
import { Sheet, SheetContent, SheetDescription, SheetHeader } from "~/components/ui/Sheet"

import { TokenAction } from "@shotgun/types/spot"
import { TimeSeriesEvents, TimeSeriesMap } from "@shotgun/types/timeSeries"
import { getTimeDifference } from "@shotgun/utils"
import { formatAddress, formatAmount, formatPercentage } from "@shotgun/utils/format"

import { apiBaseUrl } from "~/constants"
import { env } from "~/env"
import SpotChart from "../SpotChart"
import SpotHistoryTable from "../SpotHistoryTable"

const Wrapper = ({ children }: { children: React.ReactNode }) => (
  <div className="flex items-center justify-between py-2">{children}</div>
)

const tabs = ["Trade Details", "Trade History"] as const
type Tab = (typeof tabs)[number]

interface Props {
  spot: TokenAction
  isOpen: boolean
  onClose: () => void
}

const isDev = env.NEXT_PUBLIC_DEV_ENV === "true"

const SpotTradeDetailsSheet = ({ spot, isOpen, onClose }: Props) => {
  const [activeTab, setActiveTab] = useState<Tab>("Trade Details")

  const isDesktop = useIsDesktop()
  const { formatCurrency } = useCurrencyFormatter()

  // const { data: tradeDetails } = useSpotTradeDetailsQuery(spotApiBaseUrl, {
  //   chain: ChainKeys.SOLANA,
  //   tokenAddress: spot.token.token_address,
  //   walletAddress: spot.wallet_address,
  // })

  const { data, isLoading } = useTradeTimeSeries(apiBaseUrl, {
    tradeId:
      "0x48202a51c0d5d81b3ebed55016408a0e0a0afaae_ARBITRUM_address_0xfa7f8980b0f1e64a2062791cc3b0871572f1f7f0_True__278891538",
  })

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
        y: data.timeseries[timestamp]?.pnl ?? 0, //TODO: check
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
        <SheetHeader>
          <DialogTitle>Trade Details</DialogTitle>
          <SheetDescription />
        </SheetHeader>

        <div className="flex size-full flex-col">
          <div className="flex items-center gap-2 border-y border-border-background p-4">
            <Image
              alt=""
              className="size-6 rounded-full border border-border"
              src={
                isDev
                  ? spot.token.image
                  : "https://s2.coinmarketcap.com/static/img/coins/64x64/34078.png"
              }
            />
            <p className="text-base">{spot.token.denom}</p>
          </div>

          <SpotChart
            data={isDev ? [] : timeSeriesData}
            isLoading={isLoading}
            eventsData={isDev ? [] : timeSeriesEvents}
          />

          <div className="flex w-full gap-4 p-4">
            <div className="w-full">
              {isDev ? (
                <p className="text-base font-bold text-[#80C69A]">
                  {formatCurrency(spot.unrealized_pnl)}{" "}
                  <span className="text-xs font-normal">{formatPercentage(spot.realized_roi)}</span>
                </p>
              ) : (
                <p className="text-base font-bold text-[#80C69A]">+$993.54 (10,32%)</p>
              )}

              <p className="text-muted-foreground">Realized PnL</p>
            </div>

            <div className="w-full">
              {isDev ? (
                <p className="text-base font-bold text-red-500">
                  {formatCurrency(spot.unrealized_pnl)}{" "}
                  <span className="text-xs font-normal">
                    {formatPercentage(spot.unrealized_roi)}
                  </span>
                </p>
              ) : (
                <p className="text-base font-bold text-red-500">-$6435.3 (-159,3%)</p>
              )}
              <p className="text-muted-foreground">Unrealized PnL</p>
            </div>

            <FeatureEnabled featureFlag="QA_TESTING">
              <BuySellDialog />
            </FeatureEnabled>
          </div>

          <MainTab
            role="trade-sheet-tab"
            color="bg-primary"
            className="mt-2"
            activeTab={activeTab}
            onChange={setActiveTab}
            tabs={tabs.map((tab) => ({ value: tab, label: tab }))}
          />

          {activeTab === "Trade Details" ? (
            <div className="custom-scrollbar overflow-auto border-t border-border-background px-4 py-2">
              <Wrapper>
                <p className="text-muted-foreground">Bought</p>
                <p>
                  <span className="text-xs text-muted-foreground">
                    {isDev
                      ? `(${formatAmount(spot.buy_amount, { abbreviate: true })} ${spot.token.denom}) `
                      : "(443.7k ELIZA) "}
                  </span>
                  {formatCurrency(isDev ? spot.buy_amount * spot.avg_buy_price : 20500, {
                    abbreviate: true,
                  })}
                </p>
              </Wrapper>
              <Wrapper>
                <p className="text-muted-foreground">Sold</p>

                {isDev ? (
                  <p>
                    <span className="text-xs text-muted-foreground">
                      ({formatAmount(spot.sell_amount, { abbreviate: true })} {spot.token.denom}){" "}
                    </span>
                    {formatCurrency(spot.sell_amount * spot.avg_sell_price, { abbreviate: true })}
                  </p>
                ) : (
                  <p>
                    <span className="text-xs text-muted-foreground">(231.5K ELIZA) </span>
                    {formatCurrency(10700, { abbreviate: true })}
                  </p>
                )}
              </Wrapper>
              <Wrapper>
                <p className="text-muted-foreground">Avg BUY / SELL Price</p>
                {isDev ? (
                  <p>
                    {formatCurrency(spot.avg_buy_price, { precision: 3 })} /{" "}
                    <span>{formatCurrency(spot.avg_sell_price, { precision: 3 })}</span>
                  </p>
                ) : (
                  <p>
                    {formatCurrency(0.0834, { precision: 3 })} /{" "}
                    <span>{formatCurrency(0.07081, { precision: 3 })}</span>
                  </p>
                )}
              </Wrapper>
              <Wrapper>
                <p className="text-muted-foreground">Avg BUY / SELL Amount</p>
                {isDev ? (
                  <p>
                    {formatCurrency(spot.avg_buy_amount)} /{" "}
                    <span>{formatCurrency(spot.avg_sell_amount)}</span>
                  </p>
                ) : (
                  <p>
                    {formatCurrency(1709.7)} / <span>{formatCurrency(757.56)}</span>
                  </p>
                )}
              </Wrapper>

              <Separator className="my-1.5" />

              <Wrapper>
                <p className="text-muted-foreground">Avg BUY / SELL Market Cap</p>
                {isDev ? (
                  <p>
                    {formatCurrency(undefined, { abbreviate: true })} /{" "}
                    <span>{formatCurrency(undefined, { abbreviate: true })}</span>
                  </p>
                ) : (
                  <p>
                    {formatCurrency(50300000, { abbreviate: true })} /{" "}
                    <span>{formatCurrency(47000000, { abbreviate: true })}</span>
                  </p>
                )}
              </Wrapper>

              <Wrapper>
                <p className="text-muted-foreground">
                  Transaction Ratio <span className="text-red-400">(30d)</span>
                </p>
                {isDev ? (
                  <p className="text-[#80C69A]">
                    {spot.thirty_day_txs.buy} /{" "}
                    <span className="text-[#E57070]">{spot.thirty_day_txs.sell}</span>
                  </p>
                ) : (
                  <p className="text-[#80C69A]">
                    1 / <span className="text-[#E57070]">0</span>
                  </p>
                )}
              </Wrapper>

              <Wrapper>
                <p className="text-muted-foreground">Current Balance</p>
                {isDev ? <p>{formatCurrency(undefined)}</p> : <p>{formatCurrency(4408.21)}</p>}
              </Wrapper>

              <Separator className="my-1.5" />

              <Wrapper>
                <p className="text-muted-foreground">First Entry: Price / Market Cap</p>
                {isDev ? (
                  <p>
                    {formatCurrency(spot.first_entry_price, { precision: 3 })} /{" "}
                    {formatCurrency(undefined, { abbreviate: true })}
                  </p>
                ) : (
                  <p>
                    {formatCurrency(0.0834, { precision: 3 })} /{" "}
                    {formatCurrency(50300000, { abbreviate: true })}
                  </p>
                )}
              </Wrapper>
              <Wrapper>
                <p className="text-muted-foreground">First Entry: Size</p>

                {isDev ? (
                  <p>
                    <span className="text-muted-foreground">
                      {formatAmount(spot.first_entry_size, {
                        abbreviate: true,
                      })}{" "}
                      {spot.token.denom}{" "}
                    </span>
                    {formatCurrency(spot.first_entry_size * spot.first_entry_price)}
                  </p>
                ) : (
                  <p>
                    <span className="text-muted-foreground">443.7k ELIZA </span>
                    {formatCurrency(20500, { abbreviate: true })}
                  </p>
                )}
              </Wrapper>

              <Separator className="my-1.5" />

              <Wrapper>
                <p className="text-muted-foreground">Duration</p>
                {isDev ? <p>{getTimeDifference(spot.first_action_timestamp)}</p> : <p>3h</p>}
              </Wrapper>
              <Wrapper>
                <p className="text-muted-foreground">Trader</p>
                <a
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-1 lg:gap-2"
                >
                  <Identicon
                    size={16}
                    string={
                      isDev ? spot.wallet_address : "AtvnQYaJto2DGu5y583rTNzrFxt9fsz8LWR4piK2MHSz"
                    }
                  />
                  <p className="text-[#5689D6] underline">
                    {formatAddress(
                      isDev ? spot.wallet_address : "AtvnQYaJto2DGu5y583rTNzrFxt9fsz8LWR4piK2MHSz"
                    )}
                  </p>
                  <ArrowUpRight className="size-3 text-text-muted" />
                </a>
              </Wrapper>
            </div>
          ) : (
            <SpotHistoryTable />
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}

export default SpotTradeDetailsSheet
