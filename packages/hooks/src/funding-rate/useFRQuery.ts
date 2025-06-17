import { useQuery } from "@tanstack/react-query"

import { ExchangeType } from "@shotgun/types"
import { PerpToken } from "@shotgun/types/perps"
import { PerpsProtocolKeys } from "@shotgun/types/protocols"
import handleApiResponse from "@shotgun/utils/api"
import { useSettingsStore } from "@shotgun/zustand"

import { queryKeys } from "./queryKeys"

export type FREntry = {
  token: PerpToken
  stats: Partial<Record<PerpsProtocolKeys, number>>
}

export type FRArgs = {
  offset: number
  limit: number
  exchange: ExchangeType
  protocols: PerpsProtocolKeys[]
  tokenFilter?: string
}

type ApiResponse = {
  data: FREntry[]
  total: number
}

const useFRQuery = (baseUrl: string, args: FRArgs) => {
  const favorites = useSettingsStore((s) => s.favorites.fr)

  return useQuery<ApiResponse>({
    queryKey: queryKeys.fundingRate(args, favorites),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/funding-rate`)

      url.searchParams.append("offset", args.offset.toString())
      url.searchParams.append("limit", args.limit.toString())
      url.searchParams.append("exchange", args.exchange)
      args.protocols.forEach((protocol) => url.searchParams.append("protocols", protocol))
      favorites.forEach((token) => url.searchParams.append("fav_tokens", token))

      args.tokenFilter && url.searchParams.append("token_filter", args.tokenFilter.toString())
      url.searchParams.append("protocol", PerpsProtocolKeys.GMX_V2)
      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
  })
}

export default useFRQuery
