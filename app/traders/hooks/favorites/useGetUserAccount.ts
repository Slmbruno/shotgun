import { useQuery } from "@tanstack/react-query"

import { apiBaseUrl } from "~/hooks/useCurrenciesApi"

import { queryKeys } from "~/app/overview/queryKeys"
import { useSettingsStore } from "~/stores"
import handleApiResponse from "~/utils/api"

type ApiResponse = {
  id: string
  login_id: string
  referral_link: string
}

const useGetUserAccount = () => {
  const address = useSettingsStore((s) => s.wallet?.address)

  return useQuery<ApiResponse>({
    queryKey: queryKeys.userAccount(address),
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/user_account/get_account_by_wallet_address`)

      address && url.searchParams.append("wallet_address", address)

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
    enabled: Boolean(address),
  })
}

export default useGetUserAccount
