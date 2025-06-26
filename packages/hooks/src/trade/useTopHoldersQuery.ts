import { useQuery } from "@tanstack/react-query"

import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "./queryKeys"

export type UseTopHoldersQueryArgs = {
  tokenAddress: string
}

export type Holder = {
  wallet_address: string
  amount: number
  percentage: number
  value: {
    usd: number
    quote: number
  }
}

const useTopHoldersQuery = (baseUrl: string, args: UseTopHoldersQueryArgs) => {
  return useQuery<Holder[]>({
    queryKey: queryKeys.topHolders(args.tokenAddress),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/tokens/${args.tokenAddress}/top-holders`)

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
    enabled: !!args.tokenAddress,
  })
}

export default useTopHoldersQuery
