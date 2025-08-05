import React from "react"
import { UseQueryResult } from "@tanstack/react-query"

import { TimeseriesChart } from "~/app/rewards/_components"
import { Card, CardContent } from "~/components/Card"
import Loader from "~/components/Loader"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/Select"

import { ReferralTier, referralTierLabelMap } from "@shotgun/types/affiliates"
import { TimeSeriesResponse } from "@shotgun/types/timeSeries"

type Props = {
  title: string
  query: UseQueryResult<TimeSeriesResponse, Error>
}

type ReferralTierSelectProps = {
  tier: ReferralTier
  setTier: (tier: ReferralTier) => void
}

const ReferralTierSelect = ({ tier, setTier }: ReferralTierSelectProps) => (
  <Select defaultValue={tier} onValueChange={(val) => setTier(val as ReferralTier)}>
    <SelectTrigger className="w-[120px]">
      <SelectValue placeholder="Tier" />
    </SelectTrigger>
    <SelectContent>
      {Object.values(ReferralTier).map((entry) => (
        <SelectItem key={entry} value={entry}>
          {referralTierLabelMap[entry]}
        </SelectItem>
      ))}
    </SelectContent>
  </Select>
)

const GraphCard = ({
  title,
  query,
  tier,
  setTier,
}: Props & { tier?: ReferralTier; setTier?: (tier: ReferralTier) => void }) => (
  <Card>
    <CardContent className="p-5!">
      <div className="mb-4 flex items-center">
        <h2 className="font-medium lg:text-base">{title}</h2>
        {tier && setTier && (
          <div className="ml-auto">
            <ReferralTierSelect tier={tier} setTier={setTier} />
          </div>
        )}
      </div>
      <div className="grid h-[400px] place-content-center">
        {query.isLoading ? <Loader contained /> : <TimeseriesChart data={query.data} />}
      </div>
    </CardContent>
  </Card>
)

export default GraphCard
