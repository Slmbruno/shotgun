import { useQuery } from "@tanstack/react-query"

import { ReferralsSorting, UserReferralStats } from "@shotgun/types/referrals"
import handleApiResponse from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { queryKeys } from "./queryKeys"

type ApiResponse = {
  response: UserReferralStats[]
  total: number
}

export type UserReferralStatsArgs = {
  sortBy: ReferralsSorting
  offset: number
  limit: number
}

const useUserLeaderboardQuery = (baseUrl: string, args: UserReferralStatsArgs) => {
  const authToken = useAccountStore((s) => s.authToken)

  return useQuery<ApiResponse>({
    queryKey: queryKeys.userLeaderboard(args),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/affiliates/me/stats/user_leaderboard`)

      url.searchParams.append("sort_by", args.sortBy)
      url.searchParams.append("offset", args.offset.toString())
      url.searchParams.append("limit", args.limit.toString())

      const res = await fetch(url.toString(), {
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
      })

      return handleApiResponse(res)
    },
  })
}

export default useUserLeaderboardQuery
