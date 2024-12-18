"use client"

import React, { useMemo, useState } from "react"
import { ArrowUpRight, Clock, FileText } from "lucide-react"

import { useTradeTimeSeries } from "~/app/orders/hooks"
import { useCurrencyFormatter, useIsDesktop } from "~/hooks"

import Identicon from "~/components/Identicon"
import { Image, Separator, UnderlineTab } from "~/components/ui"
import { Sheet, SheetContent } from "~/components/ui/Sheet"

import { TimeSeriesEvents } from "~/types/timeSeries"
import { formatAddress } from "~/utils/format"
import { TimeSeriesMap } from "~/utils/timeSeries"
import { TempTokenAction } from "."
import SpotChart from "../SpotChart"
import SpotHistoryTable from "../SpotHistoryTable"

const Wrapper = ({ children }: { children: React.ReactNode }) => (
  <div className="flex items-center justify-between py-2">{children}</div>
)

const tabs = ["Trade Details", "Trade History"] as const
type Tab = (typeof tabs)[number]

interface Props {
  spot: TempTokenAction
  isOpen: boolean
  onClose: () => void
}

const SpotDetailsSheet = ({ spot, isOpen, onClose }: Props) => {
  const [activeTab, setActiveTab] = useState<Tab>("Trade Details")

  const isDesktop = useIsDesktop()
  const { formatCurrency } = useCurrencyFormatter()

  const { data, isLoading } = useTradeTimeSeries(
    "0x48202a51c0d5d81b3ebed55016408a0e0a0afaae_ARBITRUM_address_0xfa7f8980b0f1e64a2062791cc3b0871572f1f7f0_True__278891538"
  )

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

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent side={isDesktop ? "right" : "bottom"} className="h-[92%] lg:h-full">
        <div className="flex size-full flex-col">
          <div className="flex items-center gap-2 border-y border-border-background p-4">
            <Image alt="" className="size-6 rounded-full border border-border" src={""} />
            <p className="text-base">{spot.name}</p>
          </div>

          <SpotChart data={timeSeriesData} isLoading={isLoading} eventsData={timeSeriesEvents} />

          <div className="flex w-full gap-4 p-4">
            <div className="w-full">
              <p className="text-base font-bold text-[#80C69A]">+$239,993 (42,435)%</p>
              <p className="text-[#C7CDDA]">Realized PnL</p>
            </div>
            <div className="w-full">
              <p className="text-base font-bold">SELL ALL</p>
              <p className="text-[#C7CDDA]">Unrealized PnL</p>
            </div>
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
                  <span className="text-xs text-[#EDF0F5]">(1.34k CHILLGUY) </span>
                  {formatCurrency(2244)}
                </p>
              </Wrapper>
              <Wrapper>
                <p className="text-[#ABAEB9]">Sold</p>
                <p>
                  <span className="text-xs text-[#EDF0F5]">(45.4M CHILLGUY) </span>
                  {formatCurrency(287993)}
                </p>
              </Wrapper>
              <Wrapper>
                <p className="text-[#ABAEB9]">Avg BUY / SELL Price</p>
                <p>
                  {formatCurrency(0.44)} / <span>{formatCurrency(2.43)}</span>
                </p>
              </Wrapper>
              <Wrapper>
                <p className="text-[#ABAEB9]">Avg BUY / SELL Amount</p>
                <p>
                  {formatCurrency(343)} / <span>{formatCurrency(123)}</span>
                </p>
              </Wrapper>

              <Separator className="my-1.5" />

              <Wrapper>
                <p className="text-[#ABAEB9]">Avg BUY / SELL Market Cap</p>
                <p>
                  {formatCurrency(5458)} / <span>{formatCurrency(103345)}</span>
                </p>
              </Wrapper>
              <Wrapper>
                <p className="text-[#ABAEB9]">Transaction Ratio</p>
                <p className="text-[#80C69A]">
                  2 / <span className="text-[#E57070]">10</span>
                </p>
              </Wrapper>
              <Wrapper>
                <p className="text-[#ABAEB9]">Current Balance</p>
                <p>{formatCurrency(0)}</p>
              </Wrapper>

              <Separator className="my-1.5" />

              <Wrapper>
                <p className="text-[#ABAEB9]">First Entry: Price / Market Cap</p>
                <p>
                  {formatCurrency(0.44)} / {formatCurrency(5700, { abbreviate: true })}
                </p>
              </Wrapper>
              <Wrapper>
                <p className="text-[#ABAEB9]">First Entry: Size</p>
                <p>
                  <span className="text-[#C7CDDA]">234M CHILLGUY</span>
                  {formatCurrency(2244)}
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
                  <Identicon string={"spot.wallet_address"} />
                  <p className="text-[#5689D6] underline">{formatAddress("spot.wallet_address")}</p>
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
