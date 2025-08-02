import { useQuery } from "@tanstack/react-query"

import { ClaimableType } from "@shotgun/types/affiliates"
import handleApiResponse from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { queryKeys } from "./affiliates/queryKeys"

interface ClaimableResponse {
  amount: number
  claim_type: ClaimableType
}

const useClaimableQuery = (baseUrl: string, type: ClaimableType) => {
  const authToken = useAccountStore((s) => s.authToken)

  return useQuery<ClaimableResponse>({
    queryKey: queryKeys.getClaimable(type),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/users/me/claimable/`)
      url.searchParams.set("type", type)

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

export default useClaimableQuery
