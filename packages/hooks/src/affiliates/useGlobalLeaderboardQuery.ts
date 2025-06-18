import { useQuery } from "@tanstack/react-query"

import { ReferralsSorting, ReferralStats } from "@shotgun/types/affiliates"
import handleApiResponse from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { queryKeys } from "./queryKeys"

export type GlobalLeaderboardArgs = {
  sortBy: ReferralsSorting
  offset: number
  limit: number
}

const useGlobalLeaderboardQuery = (baseUrl: string, args: GlobalLeaderboardArgs) => {
  const authToken = useAccountStore((s) => s.authToken)

  return useQuery<{ data: ReferralStats[]; total: number }>({
    queryKey: queryKeys.globalLeaderboard(args),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/affiliates/stats/global-leaderboard`)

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

export default useGlobalLeaderboardQuery
