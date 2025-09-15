import { useMutation } from "@tanstack/react-query"

import handleApiResponse from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { executionApiBaseUrl } from "~/constants"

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
          body: JSON.stringify({
            gas_price: 50_000,
            use_jito: false,
            jito_bribe: 0,
            bloxroute_bribe: 0,
            use_bloxroute: false,
            use_tpu_client: false,
          }),
        }
      )
      return handleApiResponse<string[]>(response)
    },
  })
}

export default useCloseTokenAccountsMutation
