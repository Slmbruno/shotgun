"use client"

import { UseQueryResult } from "@tanstack/react-query"
import { parseAsStringEnum, useQueryState } from "nuqs"

import {
  useReferralStatsQuery,
  useUserRegistersTimeSeriesQuery,
  useUserTotalFeesTimeSeriesQuery,
  useUserTotalVolumeTimeSeriesQuery,
  useUserTransactionsTimeSeriesQuery,
} from "@shotgun/hooks/referrals"

import { ReferralsChart } from "~/app/affiliates/_components"
import AuthProtectionOverlay from "~/components/AuthProtectionOverlay"
import { Card, CardContent } from "~/components/Card"
import Loader from "~/components/Loader"
import { Skeleton } from "~/components/ui"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/Select"

import { ReferralTier, referralTierLabelMap, ReferralTimeSeries } from "@shotgun/types/referrals"
import { formatAmount } from "@shotgun/utils/format"

import { apiBaseUrl } from "~/constants"

const GraphCard = ({
  title,
  subtitle,
  query,
}: {
  title: string
  query: UseQueryResult<ReferralTimeSeries, Error>
  subtitle: string
}) => (
  <Card>
    <CardContent className="p-5!">
      <h2 className="mb-2 font-medium lg:text-base">{title}</h2>
      <p className="text-muted-foreground mb-4 text-xs lg:mb-6 lg:text-sm">{subtitle}</p>

      <div className="grid h-[400px] place-content-center">
        {query.isLoading ? <Loader contained /> : <ReferralsChart data={query.data} />}
      </div>
    </CardContent>
  </Card>
)

const StatsCard = ({
  title,
  value,
  isLoading,
  format,
}: {
  title: string
  isLoading: boolean
  value?: number
  format?: boolean
}) => (
  <Card>
    <CardContent>
      <p className="text-muted-foreground text-xs lg:text-base">{title}</p>

      {isLoading ? (
        <Skeleton className="flex h-8 w-20" />
      ) : (
        <p className="text-sm font-medium lg:text-xl">
          {formatAmount(value, { decimals: format ? 2 : 0 })}
        </p>
      )}
    </CardContent>
  </Card>
)

const Referral = () => {
  const [tier, setTier] = useQueryState(
    "tier",
    parseAsStringEnum(Object.values(ReferralTier)).withDefault(ReferralTier.MONTH)
  )
  const userTotalStatsQuery = useReferralStatsQuery(apiBaseUrl)
  const usersTimeSeriesQuery = useUserRegistersTimeSeriesQuery(apiBaseUrl, { tier })
  const ordersTimeSeriesQuery = useUserTransactionsTimeSeriesQuery(apiBaseUrl, { tier })
  const volumeTimeSeriesQuery = useUserTotalVolumeTimeSeriesQuery(apiBaseUrl, { tier })
  const pointsTimeSeriesQuery = useUserTotalFeesTimeSeriesQuery(apiBaseUrl, { tier })

  return (
    <div className="max-w-container text-destructive-focus mx-auto flex w-full flex-col px-4 py-10 lg:px-0">
      <AuthProtectionOverlay>
        <h1 className="mb-7 text-2xl font-medium">Total Stats</h1>

        <div className="grid grid-cols-2 gap-2 lg:grid-cols-4 lg:gap-6">
          <StatsCard
            title="Users Registered"
            value={userTotalStatsQuery.data?.users_registered}
            isLoading={userTotalStatsQuery.isLoading}
          />
          <StatsCard
            title="Total Orders"
            value={userTotalStatsQuery.data?.total_orders}
            isLoading={userTotalStatsQuery.isLoading}
          />
          <StatsCard
            format
            title="Total Volume"
            value={userTotalStatsQuery.data?.total_volume}
            isLoading={userTotalStatsQuery.isLoading}
          />
          <StatsCard
            format
            title="Total Fees"
            value={userTotalStatsQuery.data?.total_fees}
            isLoading={userTotalStatsQuery.isLoading}
          />
        </div>

        <div className="mt-8 mb-5 flex justify-end">
          {/* TODO: TIER SELECT PER CHART */}
          <Select defaultValue={tier} onValueChange={(val) => setTier(val as ReferralTier)}>
            <SelectTrigger className="lg:w-[150px]">
              <SelectValue placeholder="Sort By" />
            </SelectTrigger>
            <SelectContent>
              {Object.values(ReferralTier).map((entry) => (
                <SelectItem key={entry} value={entry}>
                  {referralTierLabelMap[entry]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2 lg:gap-5">
          <GraphCard
            title="Users Registered"
            query={usersTimeSeriesQuery}
            subtitle={`You will receive 10% of referred users' taker fees, less any fee discount.`}
          />
          <GraphCard
            title="Total Orders"
            query={ordersTimeSeriesQuery}
            subtitle={`You will receive 10% of referred users' taker fees, less any fee discount.`}
          />
          <GraphCard
            title="Total Volume"
            query={volumeTimeSeriesQuery}
            subtitle={`You will receive 10% of referred users' taker fees, less any fee discount.`}
          />
          <GraphCard
            title="Total Earnings/Points"
            query={pointsTimeSeriesQuery}
            subtitle={`You will receive 10% of referred users' taker fees, less any fee discount.`}
          />
        </div>
      </AuthProtectionOverlay>
    </div>
  )
}

export default Referral
