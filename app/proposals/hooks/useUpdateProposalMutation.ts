import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

import { Proposal } from '../types'
import { queryKeys } from '../constants/queryKeys'
import { apiBaseUrl } from '../../../hooks/useCurrenciesApi'

const useUpdateProposalMutation = (proposalId: string, authToken?: string | string[]) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: queryKeys.updateProposal(proposalId),
    mutationFn: async (proposal: Proposal) =>
      fetch(`${apiBaseUrl}/v1/proposals/${proposal.id}?auth_token=${authToken}`, {
        method: 'PUT',
        headers: {
          accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(proposal),
      })
        .then((response) => response.json())
        .then((data) => {
          return data
        }),
    onError: () => toast('There was an error updating this proposal'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.proposalsAdmin })
      toast('Proposal successfully updated')
    },
  })
}

export default useUpdateProposalMutation
