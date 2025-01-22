import { useQuery } from "@tanstack/react-query"

import { apiBaseUrl } from "~/hooks/useCurrenciesApi"

import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "~/app/overview/queryKeys"
import { useAccountStore } from "~/stores"

type ApiResponse = {
  id: string
  login_id: string
  referral_link: string
}
//TODO: move user hooks
const useGetUserAccount = (newAddress?: string) => {
  const address = useAccountStore((s) => s.wallet?.address)

  return useQuery<ApiResponse>({
    queryKey: queryKeys.userAccount(address),
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/user_account/get_account_by_wallet_address`)

      url.searchParams.append("wallet_address", newAddress ? newAddress : (address ?? ""))

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
    enabled: Boolean(newAddress ?? address),
  })
}

export default useGetUserAccount
