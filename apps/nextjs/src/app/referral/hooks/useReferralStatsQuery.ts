import { useQuery } from "@tanstack/react-query"

import { apiBaseUrl } from "../../../hooks/useCurrenciesApi"

import { ReferralStats } from "@shotgun/types"
import handleApiResponse from "@shotgun/utils/api"

import { useAccountStore } from "../../../stores"
import { queryKeys } from "../queryKeys"

const useReferralStatsQuery = () => {
  const wallet = useAccountStore((s) => s.wallet)

  return useQuery<ReferralStats>({
    queryKey: queryKeys.referralStats(wallet?.address ?? ""),
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/referrals/user_total_referral_stats`)

      url.searchParams.append("user_address", wallet?.address ?? "")

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
    enabled: Boolean(wallet),
  })
}

export default useReferralStatsQuery
