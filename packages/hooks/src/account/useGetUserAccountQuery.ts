import { useQuery } from "@tanstack/react-query"

import handleApiResponse from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { queryKeys } from "./queryKeys"

type ApiResponse = {
  id: string
  login_id: string
  referral_link: string
}

const useGetUserAccountQuery = (baseUrl: string) => {
  const authToken = useAccountStore((s) => s.authToken)

  return useQuery<ApiResponse>({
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
  })
}

export default useGetUserAccountQuery
