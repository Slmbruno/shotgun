"use client"

import React, { useMemo, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { format, formatDate, isToday } from "date-fns"
import { CalendarIcon } from "lucide-react"

import { useCurrencyFormatter } from "@shotgun/hooks"
import { useHyperliquidAddressWithFallback } from "~/app/trade/perps/_hooks"

import PnlChart from "./_components/pnl-chart"
import AccountTable from "~/app/trade/perps/_components/account-table"
import TopTradedAssets from "~/app/traders/perps/[address]/[protocol]/_components/TopTradedAssets"
import { Card } from "~/components/Card"
import { Calendar } from "~/components/ui/Calendar"
import { Carousel, CarouselContent, CarouselFooter, CarouselItem } from "~/components/ui/Carousel"
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "~/components/ui/Dialog"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { PerpsProtocolKeys } from "@shotgun/types/protocols"
import { cn } from "@shotgun/utils"

import { useHyperliquidStore } from "~/app/trade/perps/hyperliquid-store"
import HyperliquidSubscriptions from "~/app/trade/perps/hyperliquid-subscriptions"
import { infoClient } from "~/app/trade/perps/utils"
import { useIsDesktop } from "~/context/ScreenWidthProvider"

const parseDate = (date: Date) => {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`
}

type CustomDayProps = {
  date: Date
  value: number | null
}

/**
 * Custom day content: replaces the default number with custom JSX
 */
const CustomDay = ({ date, value }: CustomDayProps) => {
  const dayNumber = format(date, "d")

  const { formatCurrency } = useCurrencyFormatter()

  return (
    <div
      className={cn("relative h-full p-4", {
        "bg-destructive/5": value && value < 0,
        "bg-positive/5": value && value > 0,
      })}
    >
      <span
        className={`text-xs ${isToday(date) ? "text-foreground font-bold" : "text-muted-foreground"}`}
      >
        {dayNumber}
      </span>
      {value && (
        <div
          className={cn(
            "absolute top-[50%] left-[50%] translate-x-[-50%] translate-y-[-50%] font-mono text-sm font-medium",
            {
              "text-destructive": value < 0,
              "text-primary": value > 0,
            }
          )}
        >
          {formatCurrency(value)}
        </div>
      )}
    </div>
  )
}

const CustomCalendar = ({ events }: { events?: Map<string, number> }) => {
  // this is used just to conditional render the day component
  // showOutsideDays doesn't work with a custom day component apparently
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth())

  return (
    <div className="mx-auto p-4">
      <h2 className="mb-4 text-lg font-semibold">PnL Calendar</h2>
      <Calendar
        mode="single"
        onMonthChange={(date) => setSelectedMonth(date.getMonth())}
        classNames={{
          head_cell: "w-[100px] p-0",
          table: "w-auto border-separate border-spacing-2",
          day: "p-0",
          cell: "w-[100px] h-[100px] p-0",
          row: "flex",
        }}
        components={{
          Day: (props) => {
            if (props.date.getMonth() !== selectedMonth) {
              return null
            }

            return (
              <CustomDay date={props.date} value={events?.get(parseDate(props.date)) ?? null} />
            )
          },
        }}
      />
    </div>
  )
}

const chartTiers = ["1d", "7d", "30d", "max"] as const

type Tier = (typeof chartTiers)[number]

const getDateFormatFromTier = (tier: Tier, timestamp: number) => {
  if (tier === "1d") {
    return formatDate(timestamp, "p")
  }

  if (tier === "7d" || tier === "30d") {
    return formatDate(timestamp, "d MMM")
  }

  return formatDate(timestamp, "MMM yyyy")
}

const Performance = ({ selectedChartTier }: { selectedChartTier: Tier }) => {
  const userAddress = useHyperliquidAddressWithFallback()
  const { formatCurrency } = useCurrencyFormatter()

  const userFills = useHyperliquidStore((state) => state.userFills)
  const webData2 = useHyperliquidStore((state) => state.webData2)

  const perpsPortfolioQuery = useQuery({
    queryKey: [
      "perps-portfolio",
      {
        user: userAddress,
      },
    ],
    queryFn: () => {
      return infoClient.portfolio({
        user: userAddress,
      })
    },
  })

  const relevantDataSet = useMemo(() => {
    if (!perpsPortfolioQuery.data) {
      return
    }

    // could use a switch/object literal instead of exhaustive ifs but whatever
    if (selectedChartTier === "1d") {
      return perpsPortfolioQuery.data[4][1]
    }

    if (selectedChartTier === "7d") {
      return perpsPortfolioQuery.data[5][1]
    }

    if (selectedChartTier === "30d") {
      return perpsPortfolioQuery.data[6][1]
    }

    return perpsPortfolioQuery.data[7][1]
  }, [selectedChartTier, perpsPortfolioQuery.data])

  const pnl = Number(relevantDataSet?.pnlHistory.at(-1)?.[1] ?? 0)

  const allUnrealizedPnl =
    webData2?.clearinghouseState.assetPositions.reduce((acc, entry) => {
      return acc + Number(entry.position.unrealizedPnl)
    }, 0) ?? 0

  const accountValue =
    Number(webData2?.clearinghouseState.marginSummary.accountValue ?? 0) + allUnrealizedPnl

  return (
    <div className="flex h-full flex-col justify-between">
      {pnl && (
        <>
          <div
            className={cn("animate-in fade-in absolute -top-px left-6 z-20 h-0.5 w-1/3", {
              "bg-[linear-gradient(90deg,rgba(43,129,79,0)_0%,rgba(43,129,79,0.5)_50.5%,rgba(43,129,79,0)_100%)]":
                pnl > 0,
              "bg-[linear-gradient(90deg,rgba(255,0,0,0)_0%,rgba(255,0,0,0.5)_50.5%,rgba(255,0,0,0)_100%)]":
                pnl < 0,
            })}
          />
          <div
            className={cn(
              "animate-in fade-in absolute -top-1/3 -left-1/4 h-2/3 w-3/4 blur-[90px]",
              {
                "bg-positive/20": pnl > 0,
                "bg-destructive/20": pnl < 0,
              }
            )}
          />
        </>
      )}
      <h2 className="mb-5 text-sm font-medium">Performance</h2>
      {pnl && (
        <div>
          <div
            className={cn("font-mono text-3xl font-semibold", {
              "text-destructive": pnl < 0,
              "text-primary": pnl > 0,
            })}
          >
            {pnl > 0 && "+"}
            {formatCurrency(pnl)}
          </div>
          {/* <div
                className={cn("font-mono text-sm", {
                  "text-destructive": totalPnl < 0,
                  "text-primary": totalPnl > 0,
                })}
              >
                ROI: TODO
              </div> */}
        </div>
      )}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <div className="text-muted-foreground text-xs">Volume</div>
          <div className="font-mono text-sm font-semibold">
            {formatCurrency(relevantDataSet?.vlm)}
          </div>
        </div>
        <div>
          <Tooltip>
            <TooltipTrigger>
              <div className="text-muted-foreground text-xs underline decoration-dashed underline-offset-4">
                Account Equity
              </div>
            </TooltipTrigger>
            <TooltipContent className="max-w-[300px]">
              Balance + Unrealized PNL (approximate account value if all positions were closed)
            </TooltipContent>
          </Tooltip>
          <div className="font-mono text-sm font-semibold">{formatCurrency(accountValue)}</div>
        </div>
        <div>
          <div className="text-muted-foreground text-xs">Trades</div>
          <div className="font-mono text-sm font-semibold">{userFills?.fills.length}</div>
        </div>
      </div>
    </div>
  )
}

const PerpsMetrics = ({ selectedChartTier }: { selectedChartTier: Tier }) => {
  const userAddress = useHyperliquidAddressWithFallback()

  const perpsPortfolioQuery = useQuery({
    queryKey: [
      "perps-portfolio",
      {
        user: userAddress,
      },
    ],
    queryFn: () => {
      return infoClient.portfolio({
        user: userAddress,
      })
    },
  })

  const relevantDataSet = useMemo(() => {
    if (!perpsPortfolioQuery.data) {
      return
    }

    // could use a switch/object literal instead of exhaustive ifs but whatever
    if (selectedChartTier === "1d") {
      return perpsPortfolioQuery.data[4][1]
    }

    if (selectedChartTier === "7d") {
      return perpsPortfolioQuery.data[5][1]
    }

    if (selectedChartTier === "30d") {
      return perpsPortfolioQuery.data[6][1]
    }

    return perpsPortfolioQuery.data[7][1]
  }, [selectedChartTier, perpsPortfolioQuery.data])

  const pnl = Number(relevantDataSet?.pnlHistory.at(-1)?.[1] ?? 0)

  const formattedData = useMemo(() => {
    return (
      relevantDataSet?.pnlHistory.map((entry) => ({
        date: getDateFormatFromTier(selectedChartTier, entry[0]),
        value: Number(entry[1]),
        timestamp: entry[0],
      })) ?? []
    )
  }, [relevantDataSet, selectedChartTier])

  const dailyPnlMap = useMemo(() => {
    const localDailyPnlHistoryMap = new Map(
      perpsPortfolioQuery.data?.[7][1].pnlHistory.map((entry) => {
        const dateKey = parseDate(new Date(entry[0]))

        return [dateKey, Number(entry[1])]
      })
    )

    // purpose of the code above is to remove duplicates from same day
    const dailyTotalEntries = Array.from(localDailyPnlHistoryMap.entries())

    return new Map(
      perpsPortfolioQuery.data?.[7][1].pnlHistory.map((entry) => {
        const dateKey = parseDate(new Date(entry[0]))

        let closestValue = 0

        dailyTotalEntries.some(([key, value]) => {
          if (key !== dateKey) {
            closestValue = value
            return false
          }

          // stop loop
          return true
        })

        return [dateKey, Number(entry[1]) - closestValue]
      })
    )
  }, [perpsPortfolioQuery.data])

  return (
    <div>
      <div className="mb-5 flex justify-between">
        <h2 className="text-sm font-medium">PNL Chart</h2>
        <Dialog>
          <DialogTrigger asChild>
            <button className="text-muted-foreground hover:text-foreground cursor-pointer">
              <CalendarIcon className="size-4" />
            </button>
          </DialogTrigger>
          <DialogContent className="max-w-[800px]">
            <DialogTitle className="sr-only">PnL Calendar</DialogTitle>
            <CustomCalendar events={dailyPnlMap} />
          </DialogContent>
        </Dialog>
      </div>
      <PnlChart data={formattedData} isNegative={Number(pnl) < 0} />
    </div>
  )
}

const Content = () => {
  const [selectedChartTier, setSelectedChartTier] = useState<Tier>("1d")

  const userAddress = useHyperliquidAddressWithFallback()
  const isDesktop = useIsDesktop()

  if (isDesktop) {
    return (
      <div className="grid h-full grid-cols-3 grid-rows-[auto_314px_1fr] gap-2 p-6">
        <div className="col-span-3 flex justify-end gap-4">
          {chartTiers.map((tier) => (
            <button
              key={tier}
              className={cn(
                "font-mono text-sm uppercase",
                selectedChartTier !== tier && "text-muted-foreground cursor-pointer"
              )}
              onClick={() => setSelectedChartTier(tier)}
            >
              {tier}
            </button>
          ))}
        </div>
        <Card className="relative p-4">
          <Performance selectedChartTier={selectedChartTier} />
        </Card>
        <Card className="p-4">
          <PerpsMetrics selectedChartTier={selectedChartTier} />
        </Card>
        {/* TODO: this should be wrapped in a card for better composition. same for mobile variant bellow */}
        {/* Performance card composition is also weird due to the gradient and relative positioning */}

        {/* <Card className="flex flex-col p-4">
          <h2 className="mb-5 text-sm font-medium">Portfolio</h2>
        </Card> */}
        <TopTradedAssets traderAddress={userAddress} protocol={PerpsProtocolKeys.HYPERLIQUID} />
        <Card className="col-span-3 overflow-auto">
          <AccountTable />
        </Card>
      </div>
    )
  }

  return (
    <div className="flex h-full flex-col gap-2 p-6">
      <Carousel opts={{ loop: true }}>
        <CarouselContent className="h-[314px]">
          <CarouselItem>
            <Card className="relative h-full p-4">
              <Performance selectedChartTier={selectedChartTier} />
            </Card>
          </CarouselItem>
          <CarouselItem>
            <Card className="h-full p-4">
              <PerpsMetrics selectedChartTier={selectedChartTier} />
            </Card>
          </CarouselItem>
          <CarouselItem>
            <TopTradedAssets traderAddress={userAddress} protocol={PerpsProtocolKeys.HYPERLIQUID} />
          </CarouselItem>
        </CarouselContent>
        <CarouselFooter />
      </Carousel>
      <Card className="flex-1 overflow-auto">
        <AccountTable />
      </Card>
    </div>
  )
}

export default function PerpsPortfolioPage() {
  return (
    <>
      <HyperliquidSubscriptions />
      <Content />
    </>
  )
}
