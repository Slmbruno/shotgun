import { useQuery } from "@tanstack/react-query"

import handleApiResponse from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { perpsApiBaseUrl } from "~/constants"
import { Proposal } from "../types"
import { queryKeys } from "./queryKeys"

const useProposalQuery = (id: string) => {
  const activeWallet = useAccountStore((s) => s.activeWallet)

  return useQuery<Proposal>({
    queryKey: queryKeys.proposal(id),
    queryFn: async () => {
      const url = new URL(`${perpsApiBaseUrl}/proposals/${id}`)

      if (activeWallet) url.searchParams.append("wallet_address", activeWallet.address)

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
  })
}

export default useProposalQuery
