import { useQuery } from "@tanstack/react-query"

import { Affiliate } from "@shotgun/types/affiliates"
import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "./queryKeys"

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
