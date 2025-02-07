import { useQuery } from "@tanstack/react-query"

import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "./queryKeys"

type ApiResponse = {
  id: string
  login_id: string
  referral_link: string
}

export type GetUserAccountQueryArgs = {
  address?: string
  newAddress?: string
}

const useGetUserAccountQuery = (baseUrl: string, args: GetUserAccountQueryArgs) => {
  return useQuery<ApiResponse>({
    queryKey: queryKeys.userAccount(args),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/user_account/get_account_by_wallet_address`)

      url.searchParams.append("wallet_address", args.newAddress ?? args.address ?? "")

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
    enabled: Boolean(args.newAddress ?? args.address),
  })
}

export default useGetUserAccountQuery
