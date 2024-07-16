import { QueryKey, useMutation, useQueryClient } from '@tanstack/react-query'

import { Proposal } from '../types'
import { queryKeys } from '../constants/queryKeys'
import { useSettingsStore } from '../../../stores'
import { apiBaseUrl } from '../../../hooks/useCurrenciesApi'

function useAddVoteMutation() {
  const connectedWallet = useSettingsStore((s) => s.wallet)

  const queryClient = useQueryClient()

  return useMutation<
    Proposal,
    unknown,
    { proposalId: string; queryKey?: QueryKey },
    Proposal | Proposal[]
  >({
    mutationFn: async ({ proposalId }) =>
      fetch(
        `${apiBaseUrl}/proposals/${proposalId}/vote?wallet_address=${connectedWallet?.address}&chain=${connectedWallet?.address}`,
        {
          method: 'POST',
          headers: {
            accept: 'application/json',
            'Content-Type': 'application/json',
          },
        }
      )
        .then((res) => res.json())
        .then((data) => data),
    onMutate: async ({ proposalId, queryKey }) => {
      if (queryKey) {
        // Get a snapshot of current data
        const previousProposals = queryClient.getQueryData<Proposal[]>(queryKey)

        // Modify cache to reflect this optimistic update
        if (previousProposals) {
          queryClient.setQueryData<Proposal[]>(queryKey, (oldProposals) =>
            oldProposals?.map((proposal) => {
              if (proposal.id === proposalId) {
                return {
                  ...proposal,
                  vote_count: proposal.vote_count + 1,
                  stats: {
                    ...proposal.stats,
                    has_voted: true,
                  },
                }
              }

              return proposal
            })
          )
        }
        // Return a snapshot so we can rollback in case of failure
        return previousProposals
      }

      const previousProposal = queryClient.getQueryData<Proposal>(queryKeys.proposal(proposalId))
      queryClient.setQueryData<Proposal>(queryKeys.proposal(proposalId), (oldProposal) => {
        if (oldProposal) {
          return {
            ...oldProposal,
            vote_count: oldProposal.vote_count + 1,
            stats: {
              ...oldProposal.stats,
              has_voted: true,
            },
          }
        }

        return oldProposal
      })

      return previousProposal
    },
    onError: (error, { queryKey }, context) => {
      if (queryKey) {
        // Rollback the changes using the snapshot
        queryClient.setQueryData(queryKey, context)
      } else {
        queryClient.setQueryData(queryKeys.proposal((context as Proposal).id), context)
      }
    },
  })
}

export default useAddVoteMutation
