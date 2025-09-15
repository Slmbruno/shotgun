import { useMutation } from "@tanstack/react-query"

import handleApiResponse from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { executionApiBaseUrl } from "~/constants"

type BurnTokensArgs = {
  walletAddress: string
  burnableAddresses: string[]
}

export const useBurnTokensMutation = () => {
  const authToken = useAccountStore((s) => s.authToken)

  return useMutation({
    mutationFn: async ({ walletAddress, burnableAddresses }: BurnTokensArgs) => {
      const url = new URL(
        `${executionApiBaseUrl}/users/me/token_accounts/burn?wallet_address=${walletAddress}`
      )

      const response = await fetch(url.toString(), {
        method: "POST",
        headers: {
          Authorization: `Bearer ${authToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          token_addresses: burnableAddresses,
          action_settings: {
            gas_price: 50_000,
            gas_limit: 0,
            use_jito: false,
            jito_bribe: 0,
            bloxroute_bribe: 0,
            use_bloxroute: false,
            use_tpu_client: false,
          },
        }),
      })

      return await handleApiResponse<Record<string, string[]>>(response)
    },
  })
}
