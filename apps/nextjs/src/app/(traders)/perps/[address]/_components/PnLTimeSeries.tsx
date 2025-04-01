import React, { useMemo } from "react"
import { useParams } from "next/navigation"

import usePerpTraderParams from "../_hooks/usePerpTraderParams"
import { useTraderTimeSeries } from "../../_hooks"

import LineChart from "~/components/LineChart"
import Loader from "~/components/Loader"

import { mapTimeSeriesData } from "@shotgun/utils/timeSeries"

const PnLTimeSeries = () => {
  const { address } = useParams<{ address: string }>() //TODO: pass throguh props?
  const [{ protocol, tier }] = usePerpTraderParams()

  const timeSeriesQuery = useTraderTimeSeries(address, protocol, tier, 7)

  const timeSeriesData = useMemo(() => {
    if (timeSeriesQuery.isLoading || !timeSeriesQuery.data) return []

    return mapTimeSeriesData(Object.entries(timeSeriesQuery.data.timeseries))
  }, [timeSeriesQuery.data, timeSeriesQuery.isLoading])

  return (
    <div className="grid h-8 w-[72px] place-content-center">
      {timeSeriesQuery.isLoading ? (
        <Loader contained />
      ) : (
        <LineChart data={timeSeriesData} axes={false} zoom={false} />
      )}
    </div>
  )
}

export default PnLTimeSeries
