import { useQuery } from "@tanstack/react-query"

import handleApiResponse from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

export function fetchRecommendedBribe(baseUrl: string, authToken: string) {
  return fetch(`${baseUrl}/transactions/recommended_bribe`, {
    method: "GET",
    headers: {
      accept: "application/json",
      "Content-Type": "application/json",
      Authorization: `Bearer ${authToken}`,
    },
  })
}

type RecommendedBribe = {
  recommended_low_bribe: number
  recommended_high_bribe: number
  recommended_medium_bribe: number
}

const useGetRecommendedBribeQuery = (baseUrl: string) => {
  const authToken = useAccountStore((s) => s.authToken)

  return useQuery({
    queryKey: ["recommended-bribe"],
    queryFn: async () => {
      const res = await fetchRecommendedBribe(baseUrl, authToken ?? "")

      return handleApiResponse<RecommendedBribe>(res).then((data) => {
        return {
          low: data.recommended_low_bribe / 10 ** 9,
          high: data.recommended_high_bribe / 10 ** 9,
          medium: data.recommended_medium_bribe / 10 ** 9,
        }
      })
    },
    enabled: !!authToken,
  })
}

export default useGetRecommendedBribeQuery
