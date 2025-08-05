import { useQuery } from "@tanstack/react-query"

import { ReferralTier } from "@shotgun/types/affiliates"
import { TimeSeriesResponse } from "@shotgun/types/timeSeries"
import handleApiResponse from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { queryKeys } from "./queryKeys"

const useTransactionVolumeQuery = (baseUrl: string, tier: ReferralTier) => {
  const authToken = useAccountStore((s) => s.authToken)

  return useQuery<TimeSeriesResponse>({
    queryKey: queryKeys.transactionVolume(tier),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/users/me/transaction-volume`)
      url.searchParams.append("tier", tier)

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

export default useTransactionVolumeQuery
