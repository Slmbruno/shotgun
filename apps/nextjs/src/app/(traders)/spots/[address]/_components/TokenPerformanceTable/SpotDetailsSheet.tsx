"use client"

import React, { useMemo, useState } from "react"
import { ArrowUpRight, Clock, FileText } from "lucide-react"

import { useTradeTimeSeries } from "@shotgun/hooks/perps"
import { useCurrencyFormatter, useIsDesktop } from "~/hooks"

import BuySellDialog from "~/app/(traders)/_components/BuySellDialog"
import { FeatureEnabled } from "~/components/FeatureEnabled"
import Identicon from "~/components/Identicon"
import { Image, Separator, UnderlineTab } from "~/components/ui"
import { DialogTitle } from "~/components/ui/Dialog"
import { Sheet, SheetContent, SheetDescription, SheetHeader } from "~/components/ui/Sheet"

import { TokenAction } from "@shotgun/types/spots"
import { TimeSeriesEvents, TimeSeriesMap } from "@shotgun/types/timeSeries"
import { formatAddress } from "@shotgun/utils/format"

import { apiBaseUrl } from "~/constants"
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

const SpotDetailsSheet = ({ spot, isOpen, onClose }: Props) => {
  const [activeTab, setActiveTab] = useState<Tab>("Trade Details")

  const isDesktop = useIsDesktop()
  const { formatCurrency } = useCurrencyFormatter()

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
              src="https://s2.coinmarketcap.com/static/img/coins/64x64/34078.png"
            />
            <p className="text-base">{spot.token.denom}</p>
          </div>

          <SpotChart data={timeSeriesData} isLoading={isLoading} eventsData={timeSeriesEvents} />

          <div className="flex w-full gap-4 p-4">
            <div className="w-full">
              <p className="text-base font-bold text-[#80C69A]">+$993.54 (10,32%)</p>
              <p className="text-[#C7CDDA]">Realized PnL</p>
            </div>
            <div className="w-full">
              <p className="text-base font-bold text-red-500">-$6435.3 (-159,3%)</p>
              <p className="text-[#C7CDDA]">Unrealized PnL</p>
            </div>

            <FeatureEnabled featureFlag="QA_TESTING">
              <BuySellDialog />
            </FeatureEnabled>
          </div>

          <UnderlineTab
            role="trade-sheet-tab"
            color="bg-primary"
            className="mt-2"
            activeTab={activeTab}
            onChange={setActiveTab}
            tabs={tabs.map((tab) => ({
              value: tab,
              label: tab,
              Icon: tab === "Trade Details" ? FileText : Clock,
            }))}
          />

          {activeTab === "Trade Details" ? (
            <div className="custom-scrollbar overflow-auto border-t border-border-background px-4 py-2">
              <Wrapper>
                <p className="text-[#ABAEB9]">Bought</p>
                <p>
                  <span className="text-xs text-[#EDF0F5]">(443.7k ELIZA) </span>
                  {formatCurrency(20500, { abbreviate: true })}
                </p>
              </Wrapper>
              <Wrapper>
                <p className="text-[#ABAEB9]">Sold</p>
                <p>
                  <span className="text-xs text-[#EDF0F5]">(231.5K ELIZA) </span>
                  {formatCurrency(10700, { abbreviate: true })}
                </p>
              </Wrapper>
              <Wrapper>
                <p className="text-[#ABAEB9]">Avg BUY / SELL Price</p>
                <p>
                  {formatCurrency(0.0834, { precision: 3 })} /{" "}
                  <span>{formatCurrency(0.07081, { precision: 3 })}</span>
                </p>
              </Wrapper>
              <Wrapper>
                <p className="text-[#ABAEB9]">Avg BUY / SELL Amount</p>
                <p>
                  {formatCurrency(1709.7)} / <span>{formatCurrency(757.56)}</span>
                </p>
              </Wrapper>

              <Separator className="my-1.5" />

              <Wrapper>
                <p className="text-[#ABAEB9]">Avg BUY / SELL Market Cap</p>
                <p>
                  {formatCurrency(50300000, { abbreviate: true })} /{" "}
                  <span>{formatCurrency(47000000, { abbreviate: true })}</span>
                </p>
              </Wrapper>
              <Wrapper>
                <p className="text-[#ABAEB9]">Transaction Ratio</p>
                <p className="text-[#80C69A]">
                  1 / <span className="text-[#E57070]">0</span>
                </p>
              </Wrapper>
              <Wrapper>
                <p className="text-[#ABAEB9]">Current Balance</p>
                <p>{formatCurrency(4408.21)}</p>
              </Wrapper>

              <Separator className="my-1.5" />

              <Wrapper>
                <p className="text-[#ABAEB9]">First Entry: Price / Market Cap</p>
                <p>
                  {formatCurrency(0.0834, { precision: 3 })} /{" "}
                  {formatCurrency(50300000, { abbreviate: true })}
                </p>
              </Wrapper>
              <Wrapper>
                <p className="text-[#ABAEB9]">First Entry: Size</p>
                <p>
                  <span className="text-[#C7CDDA]">443.7k ELIZA </span>
                  {formatCurrency(20500, { abbreviate: true })}
                </p>
              </Wrapper>

              <Separator className="my-1.5" />

              <Wrapper>
                <p className="text-[#ABAEB9]">Duration</p>
                <p>3h</p>
              </Wrapper>
              <Wrapper>
                <p className="text-[#ABAEB9]">Trader</p>

                <a
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-1 lg:gap-2"
                >
                  <Identicon string={"AtvnQYaJto2DGu5y583rTNzrFxt9fsz8LWR4piK2MHSz"} />
                  <p className="text-[#5689D6] underline">
                    {formatAddress("AtvnQYaJto2DGu5y583rTNzrFxt9fsz8LWR4piK2MHSz")}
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

export default SpotDetailsSheet
