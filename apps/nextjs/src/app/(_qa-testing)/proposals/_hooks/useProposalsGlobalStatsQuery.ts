import { useQuery } from "@tanstack/react-query"

import handleApiResponse from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { perpsApiBaseUrl } from "~/constants"
import { ProposalsGlobalStats } from "../types"
import { queryKeys } from "./queryKeys"

const useProposalsGlobalStatsQuery = () => {
  const activeWallets = useAccountStore((s) => s.activeWallets)

  return useQuery<ProposalsGlobalStats>({
    queryKey: queryKeys.proposalGlobalStats,
    queryFn: async () => {
      const url = new URL(`${perpsApiBaseUrl}/proposals-global-stats`)

      activeWallets.forEach((wallet) => {
        url.searchParams.append("wallet_address", wallet)
      })

      const res = await fetch(url)

      return handleApiResponse(res)
    },
  })
}

export default useProposalsGlobalStatsQuery
