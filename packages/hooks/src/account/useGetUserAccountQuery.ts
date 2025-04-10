import { useQuery } from "@tanstack/react-query"

import { UserProfile } from "@shotgun/types/account"
import handleApiResponse from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { queryKeys } from "./queryKeys"

const useGetUserAccountQuery = (baseUrl: string) => {
  const authToken = useAccountStore((s) => s.authToken)

  return useQuery<UserProfile>({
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

      return handleApiResponse(res)
    },
    enabled: !!authToken,
  })
}

export default useGetUserAccountQuery
