import { useQuery } from "@tanstack/react-query"

import { ReferralStats } from "@shotgun/types"
import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "./queryKeys"

const useReferralStatsQuery = (baseUrl: string, address?: string) => {
  return useQuery<ReferralStats>({
    queryKey: queryKeys.referralStats(address ?? ""),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/referrals/user_total_referral_stats`)

      url.searchParams.append("user_address", address ?? "")

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
    enabled: Boolean(address),
  })
}

export default useReferralStatsQuery
