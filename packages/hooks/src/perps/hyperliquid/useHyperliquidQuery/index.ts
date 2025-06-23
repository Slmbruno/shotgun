import { useQuery } from "@tanstack/react-query"

import { PerpsProtocolKeys } from "@shotgun/types/protocols"

import { fetchHyperliquidData } from "./fetchHyperliquidData"

const useHyperliquidQuery = (apiBaseUrl: string, address: string, protocol: PerpsProtocolKeys) => {
  return useQuery({
    queryKey: ["hyperliquid", address],
    queryFn: async () => await fetchHyperliquidData(address as `0x${string}`, apiBaseUrl),
    enabled: protocol === PerpsProtocolKeys.HYPERLIQUID,
    staleTime: 30000,
    // staleTime: 30000, // 30 seconds
    // gcTime: 5 * 60 * 1000, // 5 minutes
  })
}

export default useHyperliquidQuery
