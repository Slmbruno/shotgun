import { useQuery } from "@tanstack/react-query"

import { ExecutionToken } from "@shotgun/types/execution"
import handleApiResponse from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { queryKeys } from "../execution/queryKeys"

const useTokenSearchByTokenAddressQuery = (baseUrl: string, tokenAddress: string) => {
  const authToken = useAccountStore((s) => s.authToken)

  return useQuery<ExecutionToken>({
    queryKey: queryKeys.getTokenSearchByTokenAddress(tokenAddress),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/execution/api/tokens/get/${tokenAddress}`)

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

export default useTokenSearchByTokenAddressQuery
