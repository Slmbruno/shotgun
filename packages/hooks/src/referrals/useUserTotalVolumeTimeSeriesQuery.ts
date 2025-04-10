import { useQuery } from "@tanstack/react-query"

import { Tier } from "@shotgun/types"
import { ReferralTimeSeries } from "@shotgun/types/referrals"
import handleApiResponse from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { queryKeys } from "./queryKeys"

export type UserTotalVolumeTimeSeriesQueryArgs = {
  tier: Tier
}

const useUserTotalVolumeTimeSeriesQuery = (
  baseUrl: string,
  args: UserTotalVolumeTimeSeriesQueryArgs
) => {
  const authToken = useAccountStore((s) => s.authToken)

  return useQuery<ReferralTimeSeries[]>({
    queryKey: queryKeys.userTotalVolumeTimeSeries(args),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/affiliates/me/stats/user-total-volume`)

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

export default useUserTotalVolumeTimeSeriesQuery
