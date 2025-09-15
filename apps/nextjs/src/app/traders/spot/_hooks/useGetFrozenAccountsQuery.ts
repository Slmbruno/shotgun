import { useQueries } from "@tanstack/react-query"

import handleApiResponse from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { executionApiBaseUrl } from "~/constants"

type FrozenAccountResponse = {
  token_account: string
  token_address: string
}

export const useGetFrozenAccountsQuery = (walletAddresses: string[]) => {
  const authToken = useAccountStore((s) => s.authToken)

  return useQueries({
    queries: walletAddresses.map((address) => ({
      queryKey: ["frozen-accounts", address],
      queryFn: async () => {
        const response = await fetch(
          `${executionApiBaseUrl}/users/me/token_accounts/frozen?wallet_address=${address}`,
          {
            headers: {
              Method: "GET",
              Accept: "application/json",
              Authorization: `Bearer ${authToken}`,
              "Content-Type": "application/json",
            },
          }
        )
        const frozenAccounts = await handleApiResponse<FrozenAccountResponse[]>(response)

        return frozenAccounts.map((account) => account.token_address)
      },
    })),
    combine: (results) => {
      return walletAddresses.reduce(
        (acc, address, index) => {
          acc[address] = results[index]?.data || []
          return acc
        },
        {} as Record<string, string[]>
      )
    },
  })
}
