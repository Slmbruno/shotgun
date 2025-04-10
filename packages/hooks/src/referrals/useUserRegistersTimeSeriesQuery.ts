import { useQuery } from "@tanstack/react-query"

import { Tier } from "@shotgun/types"
import { ReferralTimeSeries } from "@shotgun/types/referrals"
import handleApiResponse from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { queryKeys } from "./queryKeys"

export type ReferralTimeSeriesQueryArgs = {
  tier: Tier
}

const useUserRegistersTimeSeriesQuery = (baseUrl: string, args: ReferralTimeSeriesQueryArgs) => {
  const authToken = useAccountStore((s) => s.authToken)

  return useQuery<ReferralTimeSeries[]>({
    queryKey: queryKeys.referralTimeSeries(args),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/affiliates/me/stats/user-registers`)

      url.searchParams.append("tier", args.tier)

      const res = await fetch(url.toString(), {
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
      })

      return handleApiResponse(res)
    },
    enabled: !!authToken,
  })
}

export default useUserRegistersTimeSeriesQuery
