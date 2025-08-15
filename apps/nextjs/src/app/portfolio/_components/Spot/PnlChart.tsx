import { useMemo } from "react"
import { useQuery } from "@tanstack/react-query"
import { Calendar } from "lucide-react"

import { Card, CardContent } from "~/components/Card"
import GreenRedChart from "~/components/GreenRedChart"
import Loader from "~/components/Loader"
import { Button } from "~/components/ui"
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "~/components/ui/Dialog"

import handleApiResponse from "@shotgun/utils/api"
import { mapTimeSeriesData } from "@shotgun/utils/timeSeries"

import { solanaApiBaseUrl } from "~/constants"
import { CustomCalendar } from "../PerpsPortfolio"

const parseDate = (date: Date) => {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`
}

const useSpotPortfolioTimeseriesQuery = (selectedWallet: string) => {
  return useQuery({
    queryKey: ["spot-portfolio-timeseries", selectedWallet],
    queryFn: async () => {
      const url = new URL(`${solanaApiBaseUrl}/wallet/${selectedWallet}/pnl_timeseries`)

      const res = await fetch(url.toString())

      return handleApiResponse<{
        timeseries: Record<string, number | null>
      }>(res)
    },
  })
}

const PnlChart = ({ selectedWallet }: { selectedWallet: string }) => {
  const { data, isLoading } = useSpotPortfolioTimeseriesQuery(selectedWallet)

  const timeseriesData = useMemo(() => {
    return mapTimeSeriesData(Object.entries(data?.timeseries ?? {}))
  }, [data?.timeseries])

  const { dailyPnlMap, monthStreaks, firstMonth, lastMonth } = useMemo(() => {
    const localDailyPnlHistoryMap = new Map(
      Object.entries(data?.timeseries ?? {}).map(([date, pnl]) => {
        const dateKey = parseDate(new Date(Number(date) * 1000))
        return [dateKey, Number(pnl ?? 0)]
      })
    )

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
      firstMonth: new Date(Number(Object.keys(data?.timeseries ?? {})[0]) * 1000),
      lastMonth: new Date(
        Number(
          Object.keys(data?.timeseries ?? {})[Object.keys(data?.timeseries ?? {}).length - 1]
        ) * 1000
      ),
    }
  }, [data?.timeseries])

  return (
    <Card>
      <CardContent className="flex h-full flex-col gap-5 p-0!">
        <div className="flex items-center justify-between px-4 pt-4">
          <p className="font-medium">PnL Chart</p>

          <Dialog>
            <DialogTrigger asChild>
              <Button variant="ghost" size="icon" className="h-4!">
                <Calendar size={16} className="stroke-foreground-tertiary" />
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

              {/* <DialogFooter className="mt-auto">
                <Button variant="outline">
                  <Download className="size-4" />
                  Save
                </Button>
                <Button variant="outline">
                  <Copy className="size-4" />
                  Copy
                </Button>
              </DialogFooter> */}
            </DialogContent>
          </Dialog>
        </div>
        <div className="flex h-full min-h-0 min-w-0 flex-1">
          {isLoading ? (
            <Loader contained />
          ) : (
            <GreenRedChart data={timeseriesData} axes={false} zoom={false} />
          )}
        </div>
      </CardContent>
    </Card>
  )
}

export default PnlChart
