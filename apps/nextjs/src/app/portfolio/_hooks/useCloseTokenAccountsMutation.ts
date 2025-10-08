import { useMutation } from "@tanstack/react-query"

import { ExecutionSettings } from "@shotgun/types/execution"
import handleApiResponse from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { executionApiBaseUrl } from "~/constants"

const executionSettings: ExecutionSettings = {
  use_jito: false,
  prio_fee: {
    auto_fee: false,
    fee: BigInt(50_000),
    max_fee: null,
  },
  bribe: {
    auto_fee: false,
    fee: BigInt(0),
    max_fee: null,
  },
}

const useCloseTokenAccountsMutation = () => {
  const authToken = useAccountStore((s) => s.authToken)

  return useMutation({
    mutationFn: async (walletAddress: string) => {
      const response = await fetch(
        `${executionApiBaseUrl}/users/me/token_accounts/close?wallet_address=${walletAddress}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${authToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(executionSettings),
        }
      )
      return handleApiResponse<string[]>(response)
    },
  })
}

export default useCloseTokenAccountsMutation
