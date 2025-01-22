import { QueryKey, useMutation, useQueryClient } from "@tanstack/react-query"

import { apiBaseUrl } from "../../../hooks/useCurrenciesApi"

import handleApiResponse from "@shotgun/utils/api"

import { useAccountStore } from "../../../stores"
import { queryKeys } from "../constants/queryKeys"
import { Proposal } from "../types"

function useAddVoteMutation() {
  const connectedWallet = useAccountStore((s) => s.wallet)

  const queryClient = useQueryClient()

  return useMutation<
    Proposal,
    unknown,
    { proposalId: string; queryKey?: QueryKey },
    Proposal | Proposal[]
  >({
    mutationFn: async ({ proposalId }) => {
      const url = new URL(`${apiBaseUrl}/proposals/${proposalId}/vote`)

      if (connectedWallet) {
        url.searchParams.append("wallet_address", connectedWallet.address.toString())
      }

      const res = await fetch(url.toString(), {
        method: "POST",
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
        },
      })

      return handleApiResponse(res)
    },
    onMutate: async ({ proposalId, queryKey }) => {
      // Cancel any outgoing refetches (so they don't overwrite our optimistic update)
      await queryClient.cancelQueries({ queryKey })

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
    onError: (_, { queryKey }, context) => {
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
