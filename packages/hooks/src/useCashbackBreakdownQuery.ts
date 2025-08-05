import { useQuery } from "@tanstack/react-query"

import handleApiResponse from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { queryKeys } from "./queryKeys"

interface CashbackBreakdownResponse {
  summary: {
    total: number
    claimed: number
    unclaimed: number
  }
  cashback_rate: {
    tier: number
    early_deposit: number
    affiliate: number
  }
  progression: {
    current_tier: string
    current_volume: number
    volume_needed_for_next_tier: number
    next_tier_rate: number
    is_max_tier: boolean
  }
}

const useCashbackBreakdownQuery = (baseUrl: string) => {
  const authToken = useAccountStore((s) => s.authToken)

  return useQuery<CashbackBreakdownResponse>({
    queryKey: queryKeys.cashbackBreakdown,
    queryFn: async () => {
      const url = new URL(`${baseUrl}/users/me/cashback-breakdown`)
      const res = await fetch(url.toString(), {
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
      })
      return handleApiResponse(res)
    },
    enabled: !!authToken,
  })
}

export default useCashbackBreakdownQuery
