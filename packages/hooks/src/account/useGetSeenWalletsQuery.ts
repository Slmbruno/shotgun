import { useQuery } from "@tanstack/react-query"

import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "./queryKeys"

const useGetSeenWalletsQuery = (baseUrl: string) => {
  return useQuery<{ wallets: string[] }>({
    queryKey: queryKeys.userAccount(),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/users/me/seen_wallets`)

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
  })
}

export default useGetSeenWalletsQuery
