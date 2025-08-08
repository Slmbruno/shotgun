import { useMutation, useQueryClient } from "@tanstack/react-query"

import { ClaimableType } from "@shotgun/types/affiliates"
import handleApiResponse, { ApiError } from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { queryKeys as affiliateQueryKeys } from "./affiliates/queryKeys"
import { queryKeys as cashbackQueryKeys } from "./queryKeys"

export type ClaimRewardsMutationArgs = {
  type: ClaimableType
  wallet_address: string
  baseUrl: string
}

export interface ClaimRewardsResponse {
  claim_type: ClaimableType
  amount: number
  status: string
  tx_hash: string
  date: string
}

const useClaimRewardsMutation = () => {
  const authToken = useAccountStore((s) => s.authToken)
  const queryClient = useQueryClient()

  return useMutation<ClaimRewardsResponse, ApiError, ClaimRewardsMutationArgs>({
    mutationFn: async ({ baseUrl, type, wallet_address }) => {
      const url = new URL(`${baseUrl}/users/me/claim/`)
      url.searchParams.set("type", type)
      url.searchParams.set("wallet_address", wallet_address)

      const res = await fetch(url.toString(), {
        method: "POST",
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
      })

      return handleApiResponse(res)
    },
    async onSuccess(_data, variables) {
      await queryClient.invalidateQueries({
        queryKey: affiliateQueryKeys.getClaimable(variables.type),
      })
      await queryClient.invalidateQueries({ queryKey: cashbackQueryKeys.cashbackBreakdown })
    },
  })
}

export default useClaimRewardsMutation
