import { useQuery } from "@tanstack/react-query"

import handleApiResponse from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { perpsApiBaseUrl } from "~/constants"
import { ProposalsGlobalStats } from "../types"
import { queryKeys } from "./queryKeys"

const useProposalsGlobalStatsQuery = () => {
  const wallet = useAccountStore((s) => s.wallet)

  return useQuery<ProposalsGlobalStats>({
    queryKey: queryKeys.proposalGlobalStats,
    queryFn: async () => {
      const url = new URL(`${perpsApiBaseUrl}/proposals-global-stats`)

      wallet && url.searchParams.append("wallet_address", wallet.address)

      const res = await fetch(url)

      return handleApiResponse(res)
    },
  })
}

export default useProposalsGlobalStatsQuery
