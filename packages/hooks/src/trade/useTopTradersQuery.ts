import { useQuery } from "@tanstack/react-query"

import { TopTrader } from "@shotgun/types/trending"
import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "./queryKeys"

export type UseTopTradersQueryArgs = {
  tokenAddress: string
}

const useTopTradersQuery = (baseUrl: string, args: UseTopTradersQueryArgs) => {
  return useQuery<TopTrader[]>({
    queryKey: queryKeys.topTraders(args.tokenAddress),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/tokens/${args.tokenAddress}/top-traders`)

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
  })
}

export default useTopTradersQuery
