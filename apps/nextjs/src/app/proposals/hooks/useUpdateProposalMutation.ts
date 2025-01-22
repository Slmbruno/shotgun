import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { apiBaseUrl } from "../../../hooks/useCurrenciesApi"

import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "../constants/queryKeys"
import { Proposal } from "../types"

const useUpdateProposalMutation = (proposalId: string, authToken?: string) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: queryKeys.updateProposal(proposalId),
    mutationFn: async (proposal: Proposal) => {
      const url = new URL(`${apiBaseUrl}/proposals/${proposal.id}`)

      authToken && url.searchParams.append("auth_token", authToken)

      const res = await fetch(url.toString(), {
        method: "PUT",
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(proposal),
      })

      return handleApiResponse(res)
    },

    onError: () => toast("There was an error updating this proposal"),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.proposalsAdmin })
      toast("Proposal successfully updated")
    },
  })
}

export default useUpdateProposalMutation
