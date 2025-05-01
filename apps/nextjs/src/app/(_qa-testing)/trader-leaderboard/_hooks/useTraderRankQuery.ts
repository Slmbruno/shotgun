import { useQuery } from "@tanstack/react-query"

import { ProtocolKeys } from "@shotgun/types/protocols"
import handleApiResponse from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { perpsApiBaseUrl } from "~/constants"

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
  const activeWallet = useAccountStore((s) => s.activeWallet)

  return useQuery<Response>({
    queryKey: ["traderRank", activeWallet?.address, protocol, limit],
    queryFn: async () => {
      const url = new URL(`${perpsApiBaseUrl}/traders/${activeWallet?.address}/rank`)

      protocol && url.searchParams.append("protocol", protocol)
      url.searchParams.append("limit", limit.toString())

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
    enabled: Boolean(activeWallet?.address),
  })
}

export default useTraderRankQuery
