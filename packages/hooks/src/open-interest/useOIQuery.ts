import { useQuery } from "@tanstack/react-query"

import { ExchangeType } from "@shotgun/types"
import { OIEntry, Side } from "@shotgun/types/open-interest"
import { PerpsProtocolKeys } from "@shotgun/types/protocols"
import handleApiResponse from "@shotgun/utils/api"
import { useSettingsStore } from "@shotgun/zustand"

import { queryKeys } from "./queryKeys"

type ApiResponse = {
  data: OIEntry[]
  total: number
}

export type OIArgs = {
  offset: number
  limit: number
  tokenFilter: string
  side: Side
  exchange: ExchangeType
  protocols: PerpsProtocolKeys[]
}

const useOIQuery = (baseUrl: string, args: OIArgs) => {
  const favorites = useSettingsStore((s) => s.favorites.oi)

  return useQuery<ApiResponse>({
    queryKey: queryKeys.openInterest(args, favorites),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/open-interest`)

      url.searchParams.append("offset", args.offset.toString())
      url.searchParams.append("limit", args.limit.toString())
      url.searchParams.append("side", args.side.toString())
      url.searchParams.append("exchange", args.exchange.toString())
      url.searchParams.append("protocol", PerpsProtocolKeys.GMX_V2)
      args.protocols.forEach((protocol) => url.searchParams.append("protocols", protocol))
      favorites.forEach((token) => url.searchParams.append("fav_tokens", token))

      args.tokenFilter && url.searchParams.append("token_filter", args.tokenFilter.toString())

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
  })
}

export default useOIQuery
