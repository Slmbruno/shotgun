import { useQuery } from "@tanstack/react-query"

import { apiBaseUrl } from "../../../hooks/useCurrenciesApi"

import handleApiResponse from "@shotgun/utils/api"

import { useAccountStore } from "../../../stores"
import { queryKeys } from "../constants/queryKeys"
import { ProposalsGlobalStats } from "../types"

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
