import { useQuery } from "@tanstack/react-query"

import { useSettingsStore } from "~/stores"
import { ProtocolKeys } from "../../../constants/protocols"
import { apiBaseUrl } from "../../../hooks/useCurrenciesApi"
import { ExchangeType, MarketToken } from "../../../types"
import handleApiResponse from "../../../utils/api"
import { queryKeys } from "../../overview/queryKeys"

export type FREntry = {
  token: MarketToken
  stats: { [key in ProtocolKeys]?: number }
}

export type FRArgs = {
  offset: number
  limit: number
  exchange: ExchangeType
  protocols: ProtocolKeys[]
  tokenFilter?: string
}

type ApiResponse = {
  data: FREntry[]
  total: number
}

const useFRQuery = (args: FRArgs) => {
  const favorites = useSettingsStore((s) => s.favorites.fr)

  return useQuery<ApiResponse>({
    queryKey: queryKeys.fundingRate(args, favorites),
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/funding-rate`)

      url.searchParams.append("offset", args.offset.toString())
      url.searchParams.append("limit", args.limit.toString())
      url.searchParams.append("exchange", args.exchange.toString())
      args.protocols.forEach((protocol) => url.searchParams.append("protocols", protocol))
      favorites.forEach((token) => url.searchParams.append("fav_tokens", token))

      args.tokenFilter && url.searchParams.append("token_filter", args.tokenFilter.toString())

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
  })
}

export default useFRQuery
