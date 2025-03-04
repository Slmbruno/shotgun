import { useQuery } from "@tanstack/react-query"

import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "./queryKeys"

type ApiResponse = {
  id: string
  login_id: string
  referral_link: string
}

const useGetUserAccountQuery = (baseUrl: string) => {
  return useQuery<ApiResponse>({
    queryKey: queryKeys.userAccount(),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/users/me`)

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
  })
}

export default useGetUserAccountQuery
