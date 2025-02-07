import { useQuery } from "@tanstack/react-query"

import { SortDir } from "@shotgun/types"
import { ReferralsSorting, UserReferralStats } from "@shotgun/types/referrals"
import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "./queryKeys"

type ApiResponse = {
  response: UserReferralStats[]
  total: number
}

export type UserReferralStatsArgs = {
  sortBy: ReferralsSorting
  sortDir: SortDir
  offset: number
  limit: number
  address?: string
}

const useUserLeaderboardQuery = (baseUrl: string, args: UserReferralStatsArgs) => {
  return useQuery<ApiResponse>({
    queryKey: queryKeys.userLeaderboard(args),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/referrals/user_leaderboard`)

      url.searchParams.append("user_address", args.address ?? "")
      url.searchParams.append("sort_by", args.sortBy)
      url.searchParams.append("sort_direction", args.sortDir)
      url.searchParams.append("offset", args.offset.toString())
      url.searchParams.append("limit", args.limit.toString())

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
    enabled: Boolean(args.address),
  })
}

export default useUserLeaderboardQuery
