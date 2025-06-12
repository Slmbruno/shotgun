import { useQuery } from "@tanstack/react-query"

import handleApiResponse from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

const useGetRecommendedFeeQuery = (baseUrl: string) => {
  const authToken = useAccountStore((s) => s.authToken)

  return useQuery<{
    recommended_low_fee: number
    recommended_high_fee: number
    recommended_medium_fee: number
  }>({
    queryKey: ["recommended-fee"],
    queryFn: async () => {
      const url = new URL(`${baseUrl}/transactions/recommended_fee`)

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

export default useGetRecommendedFeeQuery
