import { useQuery } from "@tanstack/react-query"

import handleApiResponse from "@shotgun/utils/api"

import { apiBaseUrl } from "../useCurrenciesApi"
import { queryKeys } from "./queryKeys"

type ApiResponse = {
  id: string
  login_id: string
  referral_link: string
}

const useGetUserAccountQuery = (address?: string, newAddress?: string) => {
  return useQuery<ApiResponse>({
    queryKey: queryKeys.userAccount(address),
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/user_account/get_account_by_wallet_address`)

      url.searchParams.append("wallet_address", newAddress ?? address ?? "")

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
    enabled: Boolean(newAddress ?? address),
  })
}

export default useGetUserAccountQuery
