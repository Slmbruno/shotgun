import React from "react"

import LineChart from "~/components/LineChart"
import Loader from "~/components/Loader"

import { TimeSeriesMap } from "@shotgun/types/timeSeries"

const PnLTimeSeries = ({ data, isLoading }: { data: TimeSeriesMap; isLoading: boolean }) => {
  return (
    <div className="grid h-[72px] w-full place-content-center">
      {isLoading ? <Loader contained /> : <LineChart data={data} axes={false} zoom={false} />}
    </div>
  )
}

export default PnLTimeSeries
