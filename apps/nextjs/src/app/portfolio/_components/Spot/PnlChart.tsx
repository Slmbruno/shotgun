import { useMemo } from "react"
import { useQuery } from "@tanstack/react-query"
import { Calendar } from "lucide-react"

import { Card, CardContent } from "~/components/Card"
import LineChart from "~/components/LineChart"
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

  const dailyPnlMap = useMemo(() => {
    const localDailyPnlHistoryMap = new Map(
      Object.entries(data?.timeseries ?? {}).map(([date, pnl]) => {
        const dateKey = parseDate(new Date(Number(date) * 1000))
        return [dateKey, Number(pnl ?? 0)]
      })
    )

    // purpose of the code above is to remove duplicates from same day
    const dailyTotalEntries = Array.from(localDailyPnlHistoryMap.entries())

    return new Map(
      Object.entries(data?.timeseries ?? {}).map((entry) => {
        const dateKey = parseDate(new Date(Number(entry[0]) * 1000))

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
  }, [data?.timeseries])

  return (
    <Card>
      <CardContent className="flex h-full flex-col gap-5">
        <div className="flex items-center justify-between">
          <p className="font-medium">PnL Chart</p>

          <Dialog>
            <DialogTrigger asChild>
              <Button variant="ghost" size="icon">
                <Calendar size={16} className="stroke-muted-foreground" />
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-[800px]">
              <DialogTitle className="sr-only">PnL Calendar</DialogTitle>
              <CustomCalendar events={dailyPnlMap} />
            </DialogContent>
          </Dialog>
        </div>
        <div className="flex h-full min-h-[100px] flex-1">
          {isLoading ? (
            <Loader contained />
          ) : (
            <LineChart data={timeseriesData} axes={false} zoom={false} />
          )}
        </div>
      </CardContent>
    </Card>
  )
}

export default PnlChart
