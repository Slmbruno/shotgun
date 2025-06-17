import { useQuery } from "@tanstack/react-query"

import { PerpsProtocolKeys } from "@shotgun/types/protocols"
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

export const useTraderRankQuery = (protocol: PerpsProtocolKeys | null, limit: number) => {
  const activeWallet = useAccountStore((s) => s.activeWallets[0])

  return useQuery<Response>({
    queryKey: ["traderRank", activeWallet, protocol, limit], //TODO: add all active wallets to the query key
    queryFn: async () => {
      const url = new URL(`${perpsApiBaseUrl}/traders/${activeWallet}/rank`)

      protocol && url.searchParams.append("protocol", protocol)
      url.searchParams.append("limit", limit.toString())

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
    enabled: Boolean(activeWallet),
  })
}

export default useTraderRankQuery
