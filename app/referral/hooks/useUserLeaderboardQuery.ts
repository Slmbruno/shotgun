import { useQuery } from "@tanstack/react-query"

import { apiBaseUrl } from "../../../hooks/useCurrenciesApi"
import { useSettingsStore } from "../../../stores"
import { SortDir } from "../../../types"
import handleApiResponse from "../../../utils/api"
import { queryKeys } from "../../overview/queryKeys"
import { ReferralsSorting } from "../components/GlobalReferralsTable"
import { UserReferralStats } from "../types"

type ApiResponse = {
  response: UserReferralStats[]
  total: number
}

const useUserLeaderboardQuery = (
  sortBy: ReferralsSorting,
  sortDir: SortDir,
  offset: number,
  limit: number
) => {
  const wallet = useSettingsStore((s) => s.wallet)

  return useQuery<ApiResponse>({
    queryKey: queryKeys.userLeaderboard(wallet?.address || "", sortBy, sortDir, offset, limit),
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/referrals/user_leaderboard`)

      url.searchParams.append("user_address", wallet?.address || "")
      url.searchParams.append("sort_by", sortBy)
      url.searchParams.append("sort_direction", sortDir)
      url.searchParams.append("offset", offset.toString())
      url.searchParams.append("limit", limit.toString())

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
    enabled: Boolean(wallet),
  })
}

export default useUserLeaderboardQuery
