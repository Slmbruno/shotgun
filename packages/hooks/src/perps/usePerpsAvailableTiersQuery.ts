import { useQuery } from "@tanstack/react-query"

import { Tier } from "@shotgun/types"
import { ProtocolKeys } from "@shotgun/types/protocols"
import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "./queryKeys"

export type PerpsAvailableTiersQueryArgs = {
  address: string
  protocol: ProtocolKeys | null
}

const usePerpsAvailableTiersQuery = (baseUrl: string, args: PerpsAvailableTiersQueryArgs) => {
  return useQuery<Tier[]>({
    queryKey: queryKeys.availableTiers(args),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/traders/${args.address}/get-trader-tiers`)

      args.protocol && url.searchParams.append("protocol", args.protocol)

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
    enabled: args.address !== "",
  })
}

export default usePerpsAvailableTiersQuery
