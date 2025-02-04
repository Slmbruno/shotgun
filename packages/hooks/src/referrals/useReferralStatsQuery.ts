import { useQuery } from "@tanstack/react-query"

import { ReferralStats } from "@shotgun/types"
import handleApiResponse from "@shotgun/utils/api"

import { apiBaseUrl } from "../useCurrenciesApi"
import { queryKeys } from "./queryKeys"

const useReferralStatsQuery = (address?: string) => {
  return useQuery<ReferralStats>({
    queryKey: queryKeys.referralStats(address ?? ""),
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/referrals/user_total_referral_stats`)

      url.searchParams.append("user_address", address ?? "")

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
    enabled: Boolean(address),
  })
}

export default useReferralStatsQuery
