import { useQuery } from "@tanstack/react-query"

import { AggregationType } from "@shotgun/types"
import { PerpToken } from "@shotgun/types/perps"
import { PerpsProtocolKeys } from "@shotgun/types/protocols"
import handleApiResponse from "@shotgun/utils/api"

import { perpsApiBaseUrl } from "~/constants"
import { queryKeys } from "./queryKeys"

type FRByTokensAndProtocolsBase = {
  aggregate_by: AggregationType
  value: number
}

type FRByProtocols = {
  aggregate_by: "PROTOCOL"
  protocol: PerpsProtocolKeys
} & FRByTokensAndProtocolsBase

type FRByTokens = {
  aggregate_by: "TOKEN"
  token: PerpToken
} & FRByTokensAndProtocolsBase

export type FRByTokensAndProtocols = FRByTokens | FRByProtocols

export type FRByTokensAndProtocolsArgs = {
  tokens: string[]
  protocols: PerpsProtocolKeys[]
  aggregateBy: AggregationType
}

const useFundingRateByTokensAndProtocols = (args: FRByTokensAndProtocolsArgs) => {
  return useQuery<FRByTokensAndProtocols[]>({
    queryKey: queryKeys.frByTokensAndProtocols(args),
    queryFn: async () => {
      const url = new URL(`${perpsApiBaseUrl}/funding-rate/by-tokens-and-protocols`)

      url.searchParams.append("aggregate_by", args.aggregateBy.toString() || "")

      args.tokens.forEach((token) => url.searchParams.append("tokens", token))
      args.protocols.forEach((protocol) => url.searchParams.append("protocols", protocol))

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
  })
}

export default useFundingRateByTokensAndProtocols
