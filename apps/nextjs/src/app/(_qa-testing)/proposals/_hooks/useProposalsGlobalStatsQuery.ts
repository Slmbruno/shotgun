import { useQuery } from "@tanstack/react-query"

import { apiBaseUrl } from "../../../../hooks/useCurrenciesApi"

import handleApiResponse from "@shotgun/utils/api"

import { useAccountStore } from "../../../../stores"
import { ProposalsGlobalStats } from "../types"
import { queryKeys } from "./queryKeys"

const useProposalsGlobalStatsQuery = () => {
  const wallet = useAccountStore((s) => s.wallet)

  return useQuery<ProposalsGlobalStats>({
    queryKey: queryKeys.proposalGlobalStats,
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/proposals-global-stats`)

      wallet && url.searchParams.append("wallet_address", wallet.address)

      const res = await fetch(url)

      return handleApiResponse(res)
    },
  })
}

export default useProposalsGlobalStatsQuery
