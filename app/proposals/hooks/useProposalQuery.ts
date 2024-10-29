import { useQuery } from "@tanstack/react-query"

import { apiBaseUrl } from "../../../hooks/useCurrenciesApi"

import { useSettingsStore } from "../../../stores"
import handleApiResponse from "../../../utils/api"
import { queryKeys } from "../constants/queryKeys"
import { Proposal } from "../types"

const useProposalQuery = (id: string) => {
  const wallet = useSettingsStore((s) => s.wallet)

  return useQuery<Proposal>({
    queryKey: queryKeys.proposal(id),
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/proposals/${id}`)

      if (wallet) url.searchParams.append("wallet_address", wallet.address.toString())

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
  })
}

export default useProposalQuery
