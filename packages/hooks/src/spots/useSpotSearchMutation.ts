import { useMutation } from "@tanstack/react-query"

import handleApiResponse from "@shotgun/utils/api"

import { spotApiBaseUrl } from "./useSpotAddressStatsQuery"

const useSpotSearchMutation = () => {
  return useMutation<string | null, unknown, { address: string }>({
    mutationFn: async ({ address }) => {
      const url = new URL(`${spotApiBaseUrl}/spot/search-traders`)

      url.searchParams.append("wallet_address", address.toString())

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
  })
}

export default useSpotSearchMutation
