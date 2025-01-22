import { useQuery } from "@tanstack/react-query"

import { apiBaseUrl } from "../../../hooks/useCurrenciesApi"

import { ReferralsSorting } from "../components/GlobalReferralsTable"

import { ReferralStats, SortDir } from "@shotgun/types"
import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "../queryKeys"

type ApiResponse = {
  response: ReferralStats[]
  total: number
}

const useGlobalLeaderboardQuery = (
  sortBy: ReferralsSorting,
  sortDir: SortDir,
  offset: number,
  limit: number
) => {
  return useQuery<ApiResponse>({
    queryKey: queryKeys.globalLeaderboard(sortBy, sortDir, offset, limit),
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/referrals/global_leaderboard`)

      url.searchParams.append("sort_by", sortBy)
      url.searchParams.append("sort_direction", sortDir)
      url.searchParams.append("offset", offset.toString())
      url.searchParams.append("limit", limit.toString())

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
  })
}

export default useGlobalLeaderboardQuery
