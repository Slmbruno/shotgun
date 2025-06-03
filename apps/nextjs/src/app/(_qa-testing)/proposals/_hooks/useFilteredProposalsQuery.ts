import { useQuery } from "@tanstack/react-query"

import handleApiResponse from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { perpsApiBaseUrl } from "~/constants"
import { Proposal, ProposalCategory, ProposalSorting, ProposalStatus } from "../types"
import { queryKeys } from "./queryKeys"

export type FilteredProposalsArgs = {
  limit: number
  status: ProposalStatus | null
  sortBy: ProposalSorting
  category: ProposalCategory
}

const useFilteredProposalsQuery = (args: FilteredProposalsArgs) => {
  const activeWallets = useAccountStore((s) => s.activeWallets)

  return useQuery<Proposal[]>({
    queryKey: queryKeys.filteredProposals(args),
    queryFn: async () => {
      const url = new URL(`${perpsApiBaseUrl}/proposals`)

      activeWallets.forEach((wallet) => {
        url.searchParams.append("wallet_address", wallet)
      })
      url.searchParams.append("limit", args.limit.toString())
      url.searchParams.append("proposal_category", args.category)
      url.searchParams.append("sort_type", args.sortBy)
      args.status && url.searchParams.append("proposal_status", args.status)

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
  })
}

export default useFilteredProposalsQuery
