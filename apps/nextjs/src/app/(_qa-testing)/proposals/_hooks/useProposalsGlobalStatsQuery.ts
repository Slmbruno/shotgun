import { useQuery } from "@tanstack/react-query"

import handleApiResponse from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { perpsApiBaseUrl } from "~/constants"
import { ProposalsGlobalStats } from "../types"
import { queryKeys } from "./queryKeys"

const useProposalsGlobalStatsQuery = () => {
  const activeWallet = useAccountStore((s) => s.activeWallet)

  return useQuery<ProposalsGlobalStats>({
    queryKey: queryKeys.proposalGlobalStats,
    queryFn: async () => {
      const url = new URL(`${perpsApiBaseUrl}/proposals-global-stats`)

      activeWallet && url.searchParams.append("wallet_address", activeWallet.address)

      const res = await fetch(url)

      return handleApiResponse(res)
    },
  })
}

export default useProposalsGlobalStatsQuery
