import { useMemo } from "react"
import { useQuery } from "@tanstack/react-query"
import { Calendar } from "lucide-react"

import usePnlMetrics from "../../_hooks/usePnlMetrics"

import useWalletDataClient from "~/app/trade/spot/_components/useWalletData"
import { Card, CardContent } from "~/components/Card"
import GreenRedChart from "~/components/GreenRedChart"
import Loader from "~/components/Loader"
import { Button } from "~/components/ui"
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "~/components/ui/Dialog"

import handleApiResponse from "@shotgun/utils/api"
import { mapTimeSeriesData } from "@shotgun/utils/timeSeries"

import { solanaApiBaseUrl } from "~/constants"
import { CustomCalendar } from "../PerpsPortfolio"

const useSpotPortfolioTimeseriesQuery = (selectedWallet: string, skipCache: boolean) => {
  return useQuery({
    queryKey: ["spot-portfolio-timeseries", selectedWallet],
    queryFn: async () => {
      const url = new URL(`${solanaApiBaseUrl}/wallet/${selectedWallet}/pnl_timeseries`)

      url.searchParams.append("skip_cache", skipCache ? "true" : "false")

      const res = await fetch(url.toString())

      return handleApiResponse<{
        timeseries: Record<string, number | null>
      }>(res)
    },
  })
}

const PnlChart = ({ selectedWallet }: { selectedWallet: string }) => {
  const { spotWallets } = useWalletDataClient()
  const { data, isLoading } = useSpotPortfolioTimeseriesQuery(
    selectedWallet,
    spotWallets?.some((w) => w.address === selectedWallet) ?? false
  )

  const timeseriesData = useMemo(() => {
    return mapTimeSeriesData(Object.entries(data?.timeseries ?? {}))
  }, [data?.timeseries])

  const { dailyPnlMap, monthStreaks, firstMonth, lastMonth } = usePnlMetrics(data?.timeseries)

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
