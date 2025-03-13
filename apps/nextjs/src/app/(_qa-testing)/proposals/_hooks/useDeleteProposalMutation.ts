import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import handleApiResponse from "@shotgun/utils/api"

import { perpsApiBaseUrl } from "~/constants"
import { queryKeys } from "./queryKeys"

type InputArgs = {
  authToken: string
  proposalId: string
}
const useDeleteProposalMutation = () => {
  const queryClient = useQueryClient()

  return useMutation<unknown, unknown, InputArgs>({
    mutationFn: async ({ proposalId, authToken }) => {
      const url = `${perpsApiBaseUrl}/proposals/${proposalId}?auth_token=${authToken}`

      const res = await fetch(url, { method: "DELETE" })

      return handleApiResponse(res)
    },
    onError: () => toast("There was an error deleting this proposal"),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.proposalsAdmin })
      toast("Proposal successfully deleted")
    },
  })
}

export default useDeleteProposalMutation
