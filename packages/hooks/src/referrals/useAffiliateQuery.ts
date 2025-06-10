import { useQuery } from "@tanstack/react-query"

import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "./queryKeys"

type Affiliate = {
  _id: string
  user_id: string
  affiliate_code: string
  affiliate_fee: number
  affiliate_fee_2nd_tier: number
  user_fees_discount: number
  tier: number
}
const useAffiliateQuery = (baseUrl: string, authToken: string | null) => {
  return useQuery<Affiliate>({
    queryKey: queryKeys.affiliate(),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/affiliates/me`)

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

export default useAffiliateQuery
