import { ProposalSorting, ProposalStatus } from '../types'

export const queryKeys = {
  proposals: ['proposals'],
  proposalGlobalStats: ['proposalsGlobalStats'],
  proposalsByStatus: (status: string) => ['proposals', status],
  proposal: (proposalId: string | string[] | undefined) => ['proposal', proposalId],
  updateProposal: (proposalId: string) => ['updateProposal', proposalId],
  deleteProposal: (proposalId: string) => ['deleteProposal', proposalId],
  addProposal: (proposalId: string) => ['addProposal', proposalId],
  submitProposal: (title: string) => ['submitProposal', title],
  filteredProposals: (sortBy: string, status: string, category: string) => [
    'filteredProposals',
    sortBy,
    status,
    category,
  ],
  proposalsAdmin: ['proposalsAdmin'],
  proposalsAdminSorted: (status: ProposalStatus, sortBy: ProposalSorting) => [
    'proposalsAdmin',
    status,
    sortBy,
  ],
}
