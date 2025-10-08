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
          action_settings: executionSettings,
        }),
      })

      return await handleApiResponse<Record<string, string[]>>(response)
    },
  })
}
