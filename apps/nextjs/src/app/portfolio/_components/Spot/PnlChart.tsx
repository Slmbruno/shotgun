import { useMemo } from "react"
import { Calendar } from "lucide-react"

import useAggregatedTimeseries from "../../_hooks/useAggregatedTimeseries"
import usePnlMetrics from "../../_hooks/usePnlMetrics"
import useSpotPortfolioTimeseriesQuery from "../../_hooks/useSpotPortfolioTimeseriesQuery"

import { CustomCalendar } from "~/app/portfolio/_components/PerpsPortfolio"
import useWalletDataClient from "~/app/trade/spot/_components/useWalletData"
import { Card, CardContent } from "~/components/Card"
import GreenRedChart from "~/components/GreenRedChart"
import Loader from "~/components/Loader"
import { Button } from "~/components/ui"
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "~/components/ui/Dialog"

import { mapTimeSeriesData } from "@shotgun/utils/timeSeries"

const PnlChart = ({ selectedWallets }: { selectedWallets: string[] }) => {
  const { spotWallets } = useWalletDataClient()

  const isMultiWallet = selectedWallets.length > 1

  const singleWalletQuery = useSpotPortfolioTimeseriesQuery(
    selectedWallets[0] ?? "",
    !isMultiWallet && spotWallets.some((w) => w.address === selectedWallets[0]),
    !isMultiWallet && selectedWallets.length === 1
  )

  const multiWalletQuery = useAggregatedTimeseries(isMultiWallet ? selectedWallets : [])

  const { data, isLoading } = isMultiWallet
    ? multiWalletQuery
    : { data: singleWalletQuery.data, isLoading: singleWalletQuery.isLoading }

  const timeseriesData = useMemo(() => {
    return mapTimeSeriesData(Object.entries(data?.timeseries ?? {}))
  }, [data?.timeseries])

  const { dailyPnlMap, monthStreaks, firstMonth, lastMonth } = usePnlMetrics(data?.timeseries)

  return (
    <Card>
      <CardContent className="flex h-[306px] flex-col gap-5 p-0! lg:h-full">
        <div className="flex items-center justify-between px-4 pt-4">
          <p className="font-medium">PnL Chart</p>

          <Dialog>
            <DialogTrigger asChild>
              <Button variant="ghost" size="icon" className="h-4!">
                <Calendar size={16} className="stroke-foreground-tertiary" />
              </Button>
            </DialogTrigger>

            <DialogContent className="h-full w-full max-w-full lg:h-[604px] lg:max-w-[669px]">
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
