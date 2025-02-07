import { useQuery } from "@tanstack/react-query"

import { ReferralStats, SortDir } from "@shotgun/types"
import { ReferralsSorting } from "@shotgun/types/referrals"
import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "./queryKeys"

type ApiResponse = {
  response: ReferralStats[]
  total: number
}

export type GlobalLeaderboardArgs = {
  sortBy: ReferralsSorting
  sortDir: SortDir
  offset: number
  limit: number
}

const useGlobalLeaderboardQuery = (baseUrl: string, args: GlobalLeaderboardArgs) => {
  return useQuery<ApiResponse>({
    queryKey: queryKeys.globalLeaderboard(args),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/referrals/global_leaderboard`)

      url.searchParams.append("sort_by", args.sortBy)
      url.searchParams.append("sort_direction", args.sortDir)
      url.searchParams.append("offset", args.offset.toString())
      url.searchParams.append("limit", args.limit.toString())

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
  })
}

export default useGlobalLeaderboardQuery
