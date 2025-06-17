import { useQuery, UseQueryOptions } from "@tanstack/react-query"

import { Tier } from "@shotgun/types"
import { PerpsProtocolKeys } from "@shotgun/types/protocols"
import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "./queryKeys"

export type PerpsAvailableTiersQueryArgs = {
  address: string
  protocol: PerpsProtocolKeys
}

const usePerpsAvailableTiersQuery = (
  baseUrl: string,
  args: PerpsAvailableTiersQueryArgs,
  queryOptions?: Partial<UseQueryOptions<Tier[]>>
) => {
  return useQuery<Tier[]>({
    queryKey: queryKeys.availableTiers(args),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/traders/${args.address}/get-trader-tiers`)

      url.searchParams.append("protocol", args.protocol)

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
    enabled: args.address !== "",
    ...queryOptions,
  })
}

export default usePerpsAvailableTiersQuery
