import { useQuery } from "@tanstack/react-query"

import handleApiResponse from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { perpsApiBaseUrl } from "~/constants"
import { Proposal } from "../types"
import { queryKeys } from "./queryKeys"

const useProposalQuery = (id: string) => {
  const wallet = useAccountStore((s) => s.wallet)

  return useQuery<Proposal>({
    queryKey: queryKeys.proposal(id),
    queryFn: async () => {
      const url = new URL(`${perpsApiBaseUrl}/proposals/${id}`)

      if (wallet) url.searchParams.append("wallet_address", wallet.address.toString())

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
  })
}

export default useProposalQuery
