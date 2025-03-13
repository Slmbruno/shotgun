import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import handleApiResponse from "@shotgun/utils/api"

import { perpsApiBaseUrl } from "~/constants"
import { Proposal } from "../types"
import { queryKeys } from "./queryKeys"

const useUpdateProposalMutation = (proposalId: string, authToken?: string) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: queryKeys.updateProposal(proposalId),
    mutationFn: async (proposal: Proposal) => {
      const url = new URL(`${perpsApiBaseUrl}/proposals/${proposal.id}`)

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
