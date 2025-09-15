import { useQueries } from "@tanstack/react-query"

import handleApiResponse from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { executionApiBaseUrl } from "~/constants"

function useClosableTokenAccountsQueries(walletAddresses: string[]) {
  const authToken = useAccountStore((s) => s.authToken)

  return useQueries({
    queries: walletAddresses.map((walletAddress) => ({
      queryKey: ["closable-token-accounts", walletAddress],
      queryFn: async () => {
        if (!authToken) return []

        const response = await fetch(
          `${executionApiBaseUrl}/users/me/token_accounts/closable?wallet_address=${walletAddress}`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${authToken}`,
              "Content-Type": "application/json",
            },
          }
        )
        return await handleApiResponse<string[]>(response)
      },
      enabled: !!walletAddress && !!authToken,
      refetchOnWindowFocus: true,
      refetchOnReconnect: true,
      refetchOnMount: true,
      refetchInterval: 30000,
    })),
    combine: (results) => {
      const data = results.reduce(
        (acc, result, index) => {
          if (result.data && result.isSuccess) {
            const walletAddress = walletAddresses[index]
            acc[walletAddress ?? ""] = result.data
          }

          return acc
        },
        {} as Record<string, string[]>
      )
      return { data, pending: results.some((result) => result.isPending) }
    },
  })
}

export default useClosableTokenAccountsQueries
