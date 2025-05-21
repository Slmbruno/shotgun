import { useQuery } from "@tanstack/react-query"

import handleApiResponse from "@shotgun/utils/api"

const useHyperliquidSearchQuery = (baseUrl: string, address: string) => {
  return useQuery<string>({
    queryKey: ["search-hyperliquid-address", address],
    queryFn: async () => {
      const url = new URL(`${baseUrl}/traders/search-traders-hyperliquid`)

      url.searchParams.append("wallet_address", address.toString())

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
    enabled: !!address,
  })
}

export default useHyperliquidSearchQuery
