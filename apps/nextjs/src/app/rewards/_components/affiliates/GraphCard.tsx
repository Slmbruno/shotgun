import { UseQueryResult } from "@tanstack/react-query"

import { Card, CardContent } from "~/components/Card"
import Loader from "~/components/Loader"

import { ReferralTimeSeries } from "@shotgun/types/affiliates"

import ReferralsChart from "./ReferralsChart"

type Props = {
  title: string
  query: UseQueryResult<ReferralTimeSeries, Error>
}

const GraphCard = ({ title, query }: Props) => (
  <Card>
    <CardContent className="p-5!">
      <h2 className="mb-4 font-medium lg:text-base">{title}</h2>

      <div className="grid h-[400px] place-content-center">
        {query.isLoading ? <Loader contained /> : <ReferralsChart data={query.data} />}
      </div>
    </CardContent>
  </Card>
)

export default GraphCard
