import { useQuery } from "@tanstack/react-query"

import handleApiResponse from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

export function fetchRecommendedFee(baseUrl: string, authToken: string) {
  return fetch(`${baseUrl}/transactions/recommended_fee`, {
    method: "GET",
    headers: {
      accept: "application/json",
      "Content-Type": "application/json",
      Authorization: `Bearer ${authToken}`,
    },
  })
}

type RecommendedFee = {
  recommended_low_fee: number
  recommended_high_fee: number
  recommended_medium_fee: number
  recommended_optimal_fee: number
}

const useGetRecommendedFeeQuery = (baseUrl: string) => {
  const authToken = useAccountStore((s) => s.authToken)

  return useQuery({
    queryKey: ["recommended-fee"],
    queryFn: async () => {
      const res = await fetchRecommendedFee(baseUrl, authToken ?? "")

      return handleApiResponse<RecommendedFee>(res).then((data) => {
        return {
          low: data.recommended_low_fee / 10 ** 9,
          high: data.recommended_high_fee / 10 ** 9,
          medium: data.recommended_medium_fee / 10 ** 9,
          optimal: data.recommended_optimal_fee / 10 ** 9,
        }
      })
    },

    enabled: !!authToken,
  })
}

export default useGetRecommendedFeeQuery
