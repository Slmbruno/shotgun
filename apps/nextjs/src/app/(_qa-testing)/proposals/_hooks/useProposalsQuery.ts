import { useQuery } from "@tanstack/react-query"

import handleApiResponse from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { perpsApiBaseUrl } from "~/constants"
import { Proposal, ProposalSorting, ProposalStatus } from "../types"
import { queryKeys } from "./queryKeys"

type Args = {
  status: ProposalStatus
  sortingMode: ProposalSorting
}

const useProposalsQuery = (args: Args) => {
  const activeWallets = useAccountStore((s) => s.activeWallets)

  return useQuery<Proposal[]>({
    queryKey: queryKeys.adminProposalsSorted(args.status, args.sortingMode),
    queryFn: async () => {
      const url = new URL(`${perpsApiBaseUrl}/proposals`)

      activeWallets.forEach((wallet) => {
        url.searchParams.append("wallet_address", wallet)
      })

      url.searchParams.append("sort_type", args.sortingMode)
      url.searchParams.append("proposal_status", args.status)
      url.searchParams.append("limit", "9999")

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
  })
}

export default useProposalsQuery
