"use client"

import React, { useEffect, useMemo, useState } from "react"
import Image from "next/image"
import { useQuery } from "@tanstack/react-query"
import { format, formatDate, isToday } from "date-fns"
import { CalendarIcon, ChevronLeft, ChevronRight } from "lucide-react"

import { useCurrencyFormatter } from "@shotgun/hooks"
import { useHyperliquidAddressWithFallback } from "~/app/trade/perps/_hooks"

import { StatsRow } from "~/app/portfolio/_components/StatsRow"
import TopTradedAssetsHyperliquid from "~/app/portfolio/_components/TopTradedAssetsHyperliquid"
import AccountTable from "~/app/trade/perps/_components/account-table"
import { Card, CardContent } from "~/components/Card"
import GreenRedChart from "~/components/GreenRedChart"
import Loader from "~/components/Loader"
import NoDataOverlay from "~/components/NoDataOverlay"
import { Cell } from "~/components/tableCells"
import { Button, Separator, Skeleton } from "~/components/ui"
import { Badge } from "~/components/ui/Badge"
import { Calendar } from "~/components/ui/Calendar"
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "~/components/ui/Dialog"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { PerpsTier } from "@shotgun/types/hyperliquid"
import { cn } from "@shotgun/utils"
import { useAccountStore } from "@shotgun/zustand"

import { useHyperliquidStore } from "~/app/trade/perps/hyperliquid-store"
import { infoClient, subscriptionClient } from "~/app/trade/perps/utils"
import { useIsDesktop } from "~/context/ScreenWidthProvider"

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
            "absolute top-[50%] left-[50%] translate-x-[-50%] translate-y-[-50%] text-sm font-medium text-nowrap lg:text-wrap",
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
  const isDesktop = useIsDesktop()
  const [selectedMonth, setSelectedMonth] = useState(new Date())

  return (
    <div className="flex h-full w-full flex-col">
      <div className="flex justify-between px-4 py-3">
        <h2 className="text-lg font-semibold">PnL Calendar</h2>
      </div>

      <Calendar
        shortWeekdayNames={!isDesktop}
        month={selectedMonth}
        fromMonth={firstMonth}
        toMonth={lastMonth}
        mode="single"
        onMonthChange={(date) => setSelectedMonth(date)}
        classNames={{
          head_cell: "w-full lg:w-[88px] p-0 text-foreground-tertiary px-6 py-3",
          head_row: "flex gap-0 lg:gap-1 border-b w-full",
          table: "w-auto border-separate border-spacing-2",
          day: "p-0",
          cell: "w-full lg:w-[88px] h-[68px] p-0 my-0.5",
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

      <div className="mt-auto flex flex-col items-center justify-between gap-4 px-4 py-3 lg:flex-row lg:gap-0">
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

const getDateFormatFromTier = (tier: PerpsTier, timestamp: number) => {
  if (tier === "1d") {
    return formatDate(timestamp, "p")
  }

  if (tier === "7d" || tier === "30d") {
    return formatDate(timestamp, "d MMM")
  }

  return formatDate(timestamp, "MMM yyyy")
}

const Performance = ({ selectedChartTier }: { selectedChartTier: PerpsTier }) => {
  const userAddress = useHyperliquidAddressWithFallback()
  const { formatCurrency } = useCurrencyFormatter()

  const userFills = useHyperliquidStore((state) => state.userFills)
  const webData2 = useHyperliquidStore((state) => state.webData2)
  const authToken = useAccountStore((s) => s.authToken)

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

  const pnl = !authToken ? 0 : Number(relevantDataSet?.pnlHistory.at(-1)?.[1] ?? 0)

  const { sumUnrealizedPNL, sumMarginUsed } = useMemo(() => {
    const positions = webData2?.clearinghouseState.assetPositions ?? []
    const unrealizedPNL = positions.reduce((acc, entry) => {
      return acc + Number(entry.position.unrealizedPnl)
    }, 0)
    const marginUsed = positions.reduce((acc, entry) => {
      return acc + Number(entry.position.marginUsed)
    }, 0)
    return { sumUnrealizedPNL: unrealizedPNL, sumMarginUsed: marginUsed }
  }, [webData2?.clearinghouseState.assetPositions])

  // const limitOrdersEquity =
  // webData2?.openOrders.reduce((acc, entry) => {
  //   return acc + (entry.side === "B" ? Number(entry.sz) / Number(entry.limitPx) : 0)
  // }, 0) ?? 0

  const accountValue = Number(webData2?.clearinghouseState.withdrawable ?? 0) + sumUnrealizedPNL
  const isLoading = !authToken || perpsPortfolioQuery.isLoading

  const roi = isLoading || sumMarginUsed === 0 ? 0 : (sumUnrealizedPNL / sumMarginUsed) * 100

  const { longs, shorts } = useMemo(() => {
    const longs = userFills?.fills.filter((fill) => fill.side === "B").length ?? 0
    const shorts = userFills?.fills.filter((fill) => fill.side === "A").length ?? 0
    return { longs, shorts }
  }, [userFills?.fills])

  return (
    <Card className="h-[314px] w-full">
      <CardContent className="size-full">
        {isLoading && <NoDataOverlay />}
        <div
          className={cn("absolute -top-1/3 -left-1/4 h-2/3 w-3/4 blur-[90px]", {
            "bg-positive/15": Number(pnl) > 0,
            "bg-destructive/15": Number(pnl) < 0,
          })}
        />

        <div className="flex justify-between">
          <p className="text-sm font-medium">PNL</p>
        </div>

        <div className="flex flex-1 justify-between gap-4">
          <div className="flex w-full flex-col justify-end gap-2">
            {isLoading ? (
              <Skeleton className="flex h-6 w-32" />
            ) : (
              <div
                className={cn("text-2xl font-semibold drop-shadow-[0px_0px_6px_#BCFF9E33]", {
                  "text-destructive": pnl < 0,
                  "text-positive": pnl > 0,
                })}
              >
                {pnl > 0 && "+"}
                {formatCurrency(pnl)}
              </div>
            )}

            <Badge
              size="sm"
              className="w-fit text-base font-semibold"
              variant={roi < 0 ? "destructive" : roi > 0 ? "positive" : "secondary"}
            >
              ROI: <Cell value={roi} percentage signed decimals={2} />
            </Badge>
          </div>
        </div>

        <Separator className="my-4" />

        <div className="flex gap-3">
          <div className="flex flex-1 flex-col gap-2.5">
            <StatsRow
              label="Volume"
              value={
                <p className="text-foreground-secondary">{formatCurrency(relevantDataSet?.vlm)}</p>
              }
              isLoading={isLoading}
            />

            <StatsRow
              label="Tokens Traded"
              value={
                <div className="flex items-end">
                  <p className="pr-2">{longs + shorts}</p>
                  <p className="text-xxs text-border-secondary">
                    <span className="text-primary-green">{longs}</span>
                    {" / "}
                    <span className="text-primary-red">{shorts}</span>
                  </p>
                </div>
              }
              isLoading={isLoading}
            />
          </div>

          <Separator orientation="vertical" />

          <div className="flex flex-1 flex-col gap-2">
            <StatsRow
              label={
                <Tooltip>
                  <TooltipTrigger>
                    <span className="underline decoration-dashed underline-offset-4">
                      Account Equity
                    </span>
                  </TooltipTrigger>
                  <TooltipContent className="max-w-[300px]">
                    Balance + Unrealized PNL + Margin Used (approximate account value if all
                    positions were closed)
                  </TooltipContent>
                </Tooltip>
              }
              isLoading={isLoading}
              value={
                <p className="text-foreground-secondary text-left">
                  {formatCurrency(accountValue)}
                </p>
              }
            />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

const PerpsMetrics = ({ selectedChartTier }: { selectedChartTier: PerpsTier }) => {
  const userAddress = useHyperliquidAddressWithFallback()
  const authToken = useAccountStore((s) => s.authToken)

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
    if (!perpsPortfolioQuery.data || !authToken) {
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
  }, [selectedChartTier, perpsPortfolioQuery.data, authToken])

  const formattedData = useMemo(() => {
    return (
      relevantDataSet?.pnlHistory.map((entry) => ({
        date: getDateFormatFromTier(selectedChartTier, entry[0]),
        value: Number(entry[1]),
        timestamp: entry[0],
      })) ?? []
    )
  }, [relevantDataSet, selectedChartTier])

  // TODO: refactor this to use the usePnlMetrics hook
  const { dailyPnlMap, monthStreaks, firstMonth, lastMonth } = useMemo(() => {
    const timeseries = perpsPortfolioQuery.data?.[7][1].pnlHistory ?? []

    const localDailyPnlHistoryMap = new Map(
      timeseries.map((entry) => {
        const dateKey = parseDate(new Date(entry[0]))

        return [dateKey, Number(entry[1])]
      })
    )

    // purpose of the code above is to remove duplicates from same day
    const dailyTotalEntries = Array.from(localDailyPnlHistoryMap.entries())

    const dailyPnL: [string, number][] = []
    const topPnlMap = new Map<number, { day: number; value: number }>()
    const monthStreaks = new Map<number, { currStreak: number; maxStreak: number }>()

    for (const [dateKey, pnl] of dailyTotalEntries) {
      const month = dateKey.split("-")[1]

      let closestValue = 0

      dailyTotalEntries.some(([key, value]) => {
        if (key !== dateKey) {
          closestValue = value
          return false
        }

        return true
      })

      const dayPnL = Number(pnl) - closestValue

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
    }

    return {
      dailyPnlMap: new Map(
        dailyPnL.map(([date, pnl]) => [
          date,
          { value: pnl, isTopPnl: topPnlMap.get(Number(date.split("-")[1]))?.value === pnl },
        ])
      ),
      monthStreaks,
      firstMonth: new Date(Number(timeseries[0]?.[0] ?? 0)),
      lastMonth: new Date(Number(timeseries[timeseries.length - 1]?.[0] ?? 0)),
    }
  }, [perpsPortfolioQuery.data])

  return (
    <Card>
      <CardContent className="flex h-[314px] flex-col gap-5 p-0!">
        <div className="flex items-center justify-between px-4 pt-4">
          <p className="font-medium">PnL Chart</p>

          <Dialog>
            <DialogTrigger asChild>
              <Button variant="ghost" size="icon" className="h-4!">
                <CalendarIcon size={16} className="stroke-foreground-tertiary" />
              </Button>
            </DialogTrigger>

            <DialogContent className="h-[604px] max-w-[669px]">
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
        <div className="flex h-full min-h-0 min-w-0 flex-1">
          {perpsPortfolioQuery.isLoading ? (
            <Loader contained />
          ) : (
            <GreenRedChart
              data={[{ data: formattedData.map((d) => ({ x: d.timestamp, y: d.value })) }]}
              axes={false}
              zoom={false}
            />
          )}
        </div>
      </CardContent>
    </Card>
  )
}

const Content = ({ selectedTab }: { selectedTab?: "Stats" | "Tables" }) => {
  const isDesktop = useIsDesktop()

  const webData2 = useHyperliquidStore((state) => state.webData2)
  const userFills = useHyperliquidStore((state) => state.userFills)
  const userFundings = useHyperliquidStore((state) => state.userFundings)
  const setUserFills = useHyperliquidStore((state) => state.actions.setUserFills)
  const setUserFundings = useHyperliquidStore((state) => state.actions.setUserFundings)

  const userAddress = useHyperliquidAddressWithFallback()
  useEffect(() => {
    const sub = subscriptionClient.userFills({ user: userAddress }, (data) => {
      setUserFills(data)
    })

    return () => {
      void sub.then((sub) => sub.unsubscribe())
    }
  }, [setUserFills, userAddress])

  useEffect(() => {
    const sub = subscriptionClient.userFundings({ user: userAddress }, (data) => {
      setUserFundings(data)
    })

    return () => {
      void sub.then((sub) => sub.unsubscribe())
    }
  }, [setUserFundings, userAddress])

  return (
    <>
      {(isDesktop || selectedTab === "Stats") && (
        <div className="grid w-full grid-cols-1 gap-2 p-2 lg:grid-cols-3 lg:p-0">
          <Performance selectedChartTier={"max"} />

          <PerpsMetrics selectedChartTier={"max"} />

          <TopTradedAssetsHyperliquid fills={userFills?.fills ?? []} />
        </div>
      )}

      {(isDesktop || selectedTab === "Tables") && (
        <AccountTable webData2={webData2} userFills={userFills} userFundings={userFundings} />
      )}
    </>
  )
}

export default function PerpsPortfolio({ selectedTab }: { selectedTab?: "Stats" | "Tables" }) {
  return <Content selectedTab={selectedTab} />
}
