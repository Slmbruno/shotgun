import { useQuery, UseQueryResult } from "@tanstack/react-query"

import { getClosableTokenAccounts } from "./utils"

export function useClosableTokenAccounts(
  authToken: string | null,
  walletAddress: string
): UseQueryResult<string[], Error> {
  return useQuery({
    queryKey: ["closable-token-accounts", walletAddress],
    queryFn: () => getClosableTokenAccounts(authToken, walletAddress),
    enabled: true,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
    refetchOnMount: true,
    refetchInterval: 30000,
  })
}
