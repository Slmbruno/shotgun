import { useQuery } from "@tanstack/react-query"

import { SortDir } from "@shotgun/types"
import { ReferralsSorting, UserReferralStats } from "@shotgun/types/referrals"
import handleApiResponse from "@shotgun/utils/api"

import { apiBaseUrl } from "../useCurrenciesApi"
import { queryKeys } from "./queryKeys"

type ApiResponse = {
  response: UserReferralStats[]
  total: number
}

const useUserLeaderboardQuery = (
  sortBy: ReferralsSorting,
  sortDir: SortDir,
  offset: number,
  limit: number,
  address?: string
) => {
  return useQuery<ApiResponse>({
    queryKey: queryKeys.userLeaderboard(address ?? "", sortBy, sortDir, offset, limit),
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/referrals/user_leaderboard`)

      url.searchParams.append("user_address", address ?? "")
      url.searchParams.append("sort_by", sortBy)
      url.searchParams.append("sort_direction", sortDir)
      url.searchParams.append("offset", offset.toString())
      url.searchParams.append("limit", limit.toString())

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
    enabled: Boolean(address),
  })
}

export default useUserLeaderboardQuery
