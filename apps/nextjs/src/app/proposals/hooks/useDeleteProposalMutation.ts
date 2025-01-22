import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { apiBaseUrl } from "../../../hooks/useCurrenciesApi"

import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "../constants/queryKeys"

type InputArgs = {
  authToken: string
  proposalId: string
}
const useDeleteProposalMutation = () => {
  const queryClient = useQueryClient()

  return useMutation<unknown, unknown, InputArgs>({
    mutationFn: async ({ proposalId, authToken }) => {
      const url = `${apiBaseUrl}/proposals/${proposalId}?auth_token=${authToken}`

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
