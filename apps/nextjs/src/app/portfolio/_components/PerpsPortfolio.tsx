"use client"

import React, { useMemo, useState } from "react"
import Image from "next/image"
import { useQuery } from "@tanstack/react-query"
import { format, formatDate, isToday } from "date-fns"
import { CalendarIcon, ChevronLeft, ChevronRight } from "lucide-react"

import { useCurrencyFormatter } from "@shotgun/hooks"
import { useHyperliquidAddressWithFallback } from "~/app/trade/perps/_hooks"

import AccountTable from "~/app/trade/perps/_components/account-table"
import PerpTraderStats from "~/app/traders/perps/[address]/[protocol]/_components/PerpTraderStats"
import PositionBias from "~/app/traders/perps/[address]/[protocol]/_components/PositionBias"
import TopTradedAssets from "~/app/traders/perps/[address]/[protocol]/_components/TopTradedAssets"
import { Card } from "~/components/Card"
import { Calendar } from "~/components/ui/Calendar"
import { Carousel, CarouselContent, CarouselFooter, CarouselItem } from "~/components/ui/Carousel"
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "~/components/ui/Dialog"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { PerpsProtocolKeys } from "@shotgun/types/protocols"
import { cn } from "@shotgun/utils"

import { useHyperliquidStore } from "~/app/trade/perps/hyperliquid-store"
import { infoClient } from "~/app/trade/perps/utils"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import PnlChart from "./Perps/pnl-chart"
import TopTradedAssetsHyperliquid from "./TopTradedAssetsHyperliquid"

const parseDate = (date: Date) => {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`
}

type CustomDayProps = {
  date: Date
  value: number | null
  isTopPnl: boolean
}

/**
 * Custom day content: replaces the default number with custom JSX
 */
const CustomDay = ({ date, value, isTopPnl }: CustomDayProps) => {
  const dayNumber = format(date, "d")

  const { formatCurrency } = useCurrencyFormatter()

  return (
    <div
      className={cn("relative h-full rounded p-1", {
        "bg-destructive/[0.04]": value && value < 0,
        "bg-destructive/[0.08]": value && value < -250,
        "bg-destructive/[0.16]": value && value < -1_500,
        "bg-positive/[0.04]": value && value > 0,
        "bg-positive/[0.08]": value && value > 250,
        "bg-positive/[0.16]": value && value > 1_500,
        "bg-alert/[0.16]": isTopPnl,
      })}
    >
      <span
        className={cn("text-xs opacity-30", {
          "text-foreground-tertiary": value === 0,
          "text-destructive/80": value && value < 0,
          "text-positive/80": value && value > 0,
          "text-foreground font-bold": isToday(date),
          "text-alert": isTopPnl,
        })}
      >
        {dayNumber}
      </span>

      {value ? (
        <div
          className={cn(
            "absolute top-[50%] left-[50%] translate-x-[-50%] translate-y-[-50%] text-sm font-medium",
            {
              "text-foreground-tertiary": value === 0,
              "text-destructive/80": value < 0,
              "text-destructive/90": value < -250,
              "text-destructive": value < -1_500,
              "text-positive/80": value > 0,
              "text-positive/90": value > 250,
              "text-positive": value > 1_500,
              "text-alert": isTopPnl,
            }
          )}
        >
          {formatCurrency(value, { abbreviate: true, signed: true, precision: 2 })}
        </div>
      ) : (
        <div
          className={cn(
            "absolute top-[50%] left-[50%] translate-x-[-50%] translate-y-[-50%] text-sm font-medium text-[#838790]"
          )}
        >
          0
        </div>
      )}
    </div>
  )
}

export const CustomCalendar = ({
  events,
  monthStreak,
  firstMonth,
  lastMonth,
}: {
  events: Map<string, { value: number; isTopPnl: boolean }>
  monthStreak: Map<number, { currStreak: number; maxStreak: number }>
  firstMonth: Date
  lastMonth: Date
}) => {
  // this is used just to conditional render the day component
  // showOutsideDays doesn't work with a custom day component apparently

  const [selectedMonth, setSelectedMonth] = useState(new Date())

  return (
    <div className="flex h-full w-full flex-col">
      <div className="flex justify-between px-4 py-3">
        <h2 className="text-lg font-semibold">PnL Calendar</h2>
      </div>
      <Calendar
        month={selectedMonth}
        fromMonth={firstMonth}
        toMonth={lastMonth}
        mode="single"
        onMonthChange={(date) => setSelectedMonth(date)}
        classNames={{
          head_cell: "w-[88px] p-0 text-foreground-tertiary px-6 py-3",
          head_row: "flex gap-1 border-b w-full",
          table: "w-auto border-separate border-spacing-2",
          day: "p-0",
          cell: "w-[88px] h-[68px] p-0 my-0.5",
          row: "grid grid-cols-7 gap-1",
          tbody: "p-4",
        }}
        components={{
          Day: (props) => {
            if (props.date.getMonth() !== selectedMonth.getMonth()) {
              return null
            }

            return (
              <CustomDay
                date={props.date}
                value={events.get(parseDate(props.date))?.value ?? null}
                isTopPnl={events.get(parseDate(props.date))?.isTopPnl ?? false}
              />
            )
          },
          IconLeft: ({ className, ...props }) => (
            <ChevronLeft className={cn("size-4 shrink-0", className)} {...props} />
          ),
          IconRight: ({ className, ...props }) => (
            <ChevronRight className={cn("size-4 shrink-0", className)} {...props} />
          ),
        }}
      />

      <div className="mt-auto flex items-center justify-between px-4 py-3">
        <p className="text-foreground-tertiary rounded-md border px-2 py-1 text-sm">
          Best Positive Streak in {format(selectedMonth, "MMMM yyyy")}:{" "}
          <span className="text-foreground">
            {monthStreak.get(selectedMonth.getMonth())?.maxStreak} days
          </span>
        </p>

        <Image src="/Powered-by-Shotgun.svg" alt="poweredy" width={209} height={24} />
      </div>
    </div>
  )
}

export const chartTiers = ["1d", "7d", "30d", "max"] as const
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

  const openPositionsEquity =
    webData2?.clearinghouseState.assetPositions.reduce((acc, entry) => {
      return acc + Number(entry.position.unrealizedPnl) + Number(entry.position.marginUsed)
    }, 0) ?? 0

  // const limitOrdersEquity =
  //   webData2?.openOrders.reduce((acc, entry) => {
  //     return acc + entry.side==='B'? Number(entry.)
  //   }, 0) ?? 0

  const accountValue = Number(webData2?.clearinghouseState.withdrawable ?? 0) + openPositionsEquity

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
            className={cn("text-3xl font-semibold", {
              "text-destructive": pnl < 0,
              "text-primary": pnl > 0,
            })}
          >
            {pnl > 0 && "+"}
            {formatCurrency(pnl)}
          </div>
          {/* <div
                className={cn("text-sm", {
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
          <div className="text-foreground-tertiary text-xs">Volume</div>
          <div className="text-sm font-semibold">{formatCurrency(relevantDataSet?.vlm)}</div>
        </div>
        <div>
          <Tooltip>
            <TooltipTrigger>
              <div className="text-foreground-tertiary text-xs underline decoration-dashed underline-offset-4">
                Account Equity
              </div>
            </TooltipTrigger>
            <TooltipContent className="max-w-[300px]">
              Balance + Unrealized PNL + Margin Used (approximate account value if all positions
              were closed)
            </TooltipContent>
          </Tooltip>
          <div className="text-sm font-semibold">{formatCurrency(accountValue)}</div>
        </div>
        <div>
          <div className="text-foreground-tertiary text-xs">Trades</div>
          <div className="text-sm font-semibold">{userFills?.fills.length}</div>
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

  const formattedData = useMemo(() => {
    return (
      relevantDataSet?.pnlHistory.map((entry) => ({
        date: getDateFormatFromTier(selectedChartTier, entry[0]),
        value: Number(entry[1]),
        timestamp: entry[0],
      })) ?? []
    )
  }, [relevantDataSet, selectedChartTier])

  const { dailyPnlMap, monthStreaks, firstMonth, lastMonth } = useMemo(() => {
    const localDailyPnlHistoryMap = new Map(
      perpsPortfolioQuery.data?.[7][1].pnlHistory.map((entry) => {
        const dateKey = parseDate(new Date(entry[0]))

        return [dateKey, Number(entry[1])]
      })
    )

    // purpose of the code above is to remove duplicates from same day
    const dailyTotalEntries = Array.from(localDailyPnlHistoryMap.entries())

    const dailyPnL: [string, number][] = []
    const topPnlMap = new Map<number, { day: number; value: number }>()
    const monthStreaks = new Map<number, { currStreak: number; maxStreak: number }>()

    perpsPortfolioQuery.data?.[7][1].pnlHistory.forEach((entry) => {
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

      const dayPnL = Number(entry[1]) - closestValue

      const month = dateKey.split("-")[1]

      if (dayPnL > 0) {
        const updatedCurrStreak = (monthStreaks.get(Number(month))?.currStreak ?? 0) + 1

        const updatedMaxStreak = Math.max(
          updatedCurrStreak,
          monthStreaks.get(Number(month))?.maxStreak ?? 0
        )

        monthStreaks.set(Number(month), {
          currStreak: updatedCurrStreak,
          maxStreak: updatedMaxStreak,
        })
      } else {
        monthStreaks.set(Number(month), {
          currStreak: 0,
          maxStreak: monthStreaks.get(Number(month))?.maxStreak ?? 0,
        })
      }

      const currentMonthValue = topPnlMap.get(Number(month))

      if (!currentMonthValue || currentMonthValue.value < dayPnL) {
        topPnlMap.set(Number(month), {
          day: Number(dateKey.split("-")[2]),
          value: dayPnL,
        })
      }

      dailyPnL.push([dateKey, dayPnL])
    })

    return {
      dailyPnlMap: new Map(
        dailyPnL.map(([date, pnl]) => [
          date,
          { value: pnl, isTopPnl: topPnlMap.get(Number(date.split("-")[1]))?.value === pnl },
        ])
      ),
      monthStreaks,
      firstMonth: new Date(Number(perpsPortfolioQuery.data?.[7][1].pnlHistory[0]?.[0])),
      lastMonth: new Date(
        Number(
          perpsPortfolioQuery.data?.[7][1].pnlHistory[
            perpsPortfolioQuery.data[7][1].pnlHistory.length - 1
          ]?.[0]
        )
      ),
    }
  }, [perpsPortfolioQuery.data])

  return (
    <div>
      <div className="mb-5 flex justify-between">
        <h2 className="text-sm font-medium">PNL Chart</h2>
        <Dialog>
          <DialogTrigger asChild>
            <button className="text-foreground-tertiary hover:text-foreground cursor-pointer">
              <CalendarIcon className="size-4" />
            </button>
          </DialogTrigger>
          <DialogContent className="max-w-[669px]">
            <DialogTitle className="sr-only">PnL Calendar</DialogTitle>
            <CustomCalendar
              events={dailyPnlMap}
              monthStreak={monthStreaks}
              firstMonth={firstMonth}
              lastMonth={lastMonth}
            />
          </DialogContent>
        </Dialog>
      </div>
      <PnlChart data={formattedData} />
    </div>
  )
}

const Content = () => {
  const userAddress = useHyperliquidAddressWithFallback()
  const isDesktop = useIsDesktop()

  const userFills = useHyperliquidStore((state) => state.userFills)

  if (isDesktop) {
    return (
      <>
        <div className="grid h-[314px] grid-cols-3 gap-2">
          {/* <div className="col-span-3 flex justify-end gap-4">
          {chartTiers.map((tier) => (
            <button
              key={tier}
              className={cn(
                "text-sm uppercase",
                selectedChartTier !== tier && "text-foreground-tertiary cursor-pointer"
              )}
              onClick={() => setSelectedChartTier(tier)}
            >
              {tier}
            </button>
          ))}
          </div> 

          <Card className="relative p-4">
            <Performance selectedChartTier={"max"} />
          </Card> */}

          <PerpTraderStats address={userAddress} protocol={PerpsProtocolKeys.HYPERLIQUID} />

          <PositionBias address={userAddress} />

          {/* <Card className="p-4">
          <PerpsMetrics selectedChartTier={"max"} />
          </Card> */}

          {/* TODO: this should be wrapped in a card for better composition. same for mobile variant bellow */}
          {/* Performance card composition is also weird due to the gradient and relative positioning */}
          {/* <Card className="flex flex-col p-4">
          <h2 className="mb-5 text-sm font-medium">Portfolio</h2>
        </Card> */}
          <TopTradedAssetsHyperliquid fills={userFills?.fills ?? []} />
        </div>
        <AccountTable />
      </>
    )
  }

  return (
    <>
      <Carousel opts={{ loop: true }}>
        <CarouselContent className="h-[314px] px-3">
          <CarouselItem>
            <Card className="relative h-full p-4">
              <Performance selectedChartTier={"max"} />
            </Card>
          </CarouselItem>
          <CarouselItem>
            <Card className="h-full p-4">
              <PerpsMetrics selectedChartTier={"max"} />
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
    </>
  )
}

export default function PerpsPortfolio() {
  return <Content />
}
