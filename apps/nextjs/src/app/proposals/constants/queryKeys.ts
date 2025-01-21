import { FilteredProposalsArgs } from "../hooks/useFilteredProposalsQuery"

import { ProposalSorting, ProposalStatus } from "../types"

export const queryKeys = {
  proposals: ["proposals"],
  proposalGlobalStats: ["proposalsGlobalStats"],
  proposalsByStatus: (status: string) => ["proposals", status],
  proposal: (proposalId: string | string[] | undefined) => ["proposal", proposalId],
  updateProposal: (proposalId: string) => ["updateProposal", proposalId],
  deleteProposal: (proposalId: string) => ["deleteProposal", proposalId],
  addProposal: (proposalId: string) => ["addProposal", proposalId],
  submitProposal: (title: string) => ["submitProposal", title],
  proposalsAdminSorted: (title: string) => ["submitProposal", title],
  filteredProposals: (args: FilteredProposalsArgs) => ["filteredProposals", args],
  proposalsAdmin: ["proposalsAdmin"],
  adminProposalsSorted: (status: ProposalStatus, sortBy: ProposalSorting) => [
    "adminProposalsSorted",
    status,
    sortBy,
  ],
}
