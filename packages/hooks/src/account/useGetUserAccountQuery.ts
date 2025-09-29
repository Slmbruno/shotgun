import { useQuery } from "@tanstack/react-query"

import { UserProfile } from "@shotgun/types/account"
import handleApiResponse from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { queryKeys } from "./queryKeys"

const useGetUserAccountQuery = (baseUrl: string) => {
  const authToken = useAccountStore((s) => s.authToken)

  return useQuery({
    queryKey: queryKeys.userAccount(),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/users/me`)

      const res = await fetch(url.toString(), {
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
      })

      return handleApiResponse<UserProfile>(res)
    },
    enabled: !!authToken,
    staleTime: 1000 * 60 * 1, // 1 minute
    refetchInterval: 1000 * 60 * 1, // 1 minute
  })
}

export default useGetUserAccountQuery
