import { useQuery } from "@tanstack/react-query"

import { AggregationType } from "@shotgun/types"
import { PerpToken } from "@shotgun/types/perps"
import { PerpsProtocolKeys } from "@shotgun/types/protocols"
import handleApiResponse from "@shotgun/utils/api"

import { perpsApiBaseUrl } from "~/constants"
import { queryKeys } from "./queryKeys"

type OIByTokensAndProtocolsBase = {
  aggregate_by: AggregationType
  long_volume: number
  long_orders: number
  short_volume: number
  short_orders: number
}

type OIByProtocols = {
  aggregate_by: "PROTOCOL"
  protocol: PerpsProtocolKeys
} & OIByTokensAndProtocolsBase

type OIByTokens = {
  aggregate_by: "TOKEN"
  token: PerpToken
} & OIByTokensAndProtocolsBase

export type OIByTokensAndProtocols = OIByTokens | OIByProtocols

export type OIByTokensAndProtocolsArgs = {
  tokens: string[]
  protocols: PerpsProtocolKeys[]
  aggregateBy: AggregationType
}

const useOpenInterestByTokensAndProtocols = (args: OIByTokensAndProtocolsArgs) => {
  return useQuery<OIByTokensAndProtocols[]>({
    queryKey: queryKeys.oiByTokensAndProtocols(args),
    queryFn: async () => {
      const url = new URL(`${perpsApiBaseUrl}/open-interest/by-tokens-and-protocols`)

      url.searchParams.append("aggregate_by", args.aggregateBy.toString())

      args.tokens.forEach((token) => url.searchParams.append("tokens", token))
      args.protocols.forEach((protocol) => url.searchParams.append("protocols", protocol))

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
  })
}

export default useOpenInterestByTokensAndProtocols
