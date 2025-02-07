import { useQuery } from "@tanstack/react-query"

import { Tier } from "@shotgun/types"
import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "./queryKeys"

type ReferralTimeSeries = {
  date: number
  wallet_address: string
  t1_daily_users: number
  t2_daily_users: number
  t1_total_users: number
  t2_total_users: number
  t1_daily_orders: number
  t2_daily_orders: number
  t1_total_orders: number
  t2_total_orders: number
  t1_daily_volume: number
  t2_daily_volume: number
  t1_total_volume: number
  t2_total_volume: number
  t1_daily_points: number
  t2_daily_points: number
  t1_total_points: number
  t2_total_points: number
}

export type ReferralTimeSeriesQueryArgs = {
  tier: Tier
  address?: string
}

const useReferralTimeSeriesQuery = (baseUrl: string, args: ReferralTimeSeriesQueryArgs) => {
  return useQuery<ReferralTimeSeries[]>({
    queryKey: queryKeys.referralTimeSeries(args),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/referrals/user_referral_stats_timeseries`)

      url.searchParams.append("user_address", args.address ?? "")
      url.searchParams.append("tier", args.tier)

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
    enabled: Boolean(args.address),
  })
}

export default useReferralTimeSeriesQuery
