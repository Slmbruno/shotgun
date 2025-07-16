import { useQuery, UseQueryOptions } from "@tanstack/react-query"

import { SearchResponse } from "@shotgun/types/search"
import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "./queryKeys"

export type SearchByTraderWalletProtocolQueryArgs = {
  query: string
}

const useSearchQuery = (
  baseUrl: string,
  args: SearchByTraderWalletProtocolQueryArgs,
  options?: Partial<UseQueryOptions<SearchResponse[]>>
) => {
  return useQuery<SearchResponse[]>({
    queryKey: queryKeys.search(args.query),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/search`)

      url.searchParams.append("search_param", args.query)

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
    ...options,
    enabled: args.query !== "",
  })
}

export default useSearchQuery
