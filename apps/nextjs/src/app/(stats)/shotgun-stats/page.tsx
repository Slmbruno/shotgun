"use client"

import { parseAsStringEnum, useQueryState } from "nuqs"

import {
  useReferralStatsQuery,
  useUserRegistersTimeSeriesQuery,
  useUserTotalFeesTimeSeriesQuery,
  useUserTotalVolumeTimeSeriesQuery,
  useUserTransactionsTimeSeriesQuery,
} from "@shotgun/hooks/referrals"

import GraphCard from "~/app/affiliates/_components/GraphCard"
import StatsCard from "~/app/affiliates/_components/StatsCard"
import AuthProtectionOverlay from "~/components/AuthProtectionOverlay"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/Select"

import { ReferralTier, referralTierLabelMap } from "@shotgun/types/referrals"

import { apiBaseUrl } from "~/constants"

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
          <GraphCard title="Users Registered" query={usersTimeSeriesQuery} />
          <GraphCard title="Total Orders" query={ordersTimeSeriesQuery} />
          <GraphCard title="Total Volume" query={volumeTimeSeriesQuery} />
          <GraphCard title="Total Earnings/Points" query={pointsTimeSeriesQuery} />
        </div>
      </AuthProtectionOverlay>
    </div>
  )
}

export default Referral
