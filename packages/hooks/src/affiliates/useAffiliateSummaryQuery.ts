import { useQuery } from "@tanstack/react-query"

import { ReferralStats } from "@shotgun/types/affiliates"
import handleApiResponse from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { queryKeys } from "./queryKeys"

const useAffiliateSummaryQuery = (baseUrl: string) => {
  const authToken = useAccountStore((s) => s.authToken)

  return useQuery<ReferralStats>({
    queryKey: queryKeys.referralStats(),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/affiliates/me/stats/summary`)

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

export default useAffiliateSummaryQuery
