import { useQuery } from "@tanstack/react-query"

import { apiBaseUrl } from "~/hooks/useCurrenciesApi"

import { ProtocolKeys } from "@shotgun/types/protocols"
import handleApiResponse from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

export type TraderRank = {
  position: number
  value: number
  wallet_address: string
}

interface Response {
  pnl: TraderRank[]
  roi: TraderRank[]
  win_rate: TraderRank[]
}

export const useTraderRankQuery = (protocol: ProtocolKeys | null, limit: number) => {
  const address = useAccountStore((s) => s.wallet?.address)

  return useQuery<Response>({
    queryKey: ["traderRank", address, protocol, limit],
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/traders/${address}/rank`)

      protocol && url.searchParams.append("protocol", protocol)
      url.searchParams.append("limit", limit.toString())

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
    enabled: Boolean(address),
  })
}

export default useTraderRankQuery
