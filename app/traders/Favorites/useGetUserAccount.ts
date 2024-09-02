import { useQuery } from '@tanstack/react-query'

import handleApiResponse from '../../../utils/api'
import { useSettingsStore } from '../../../stores'
import { queryKeys } from '../../overview/queryKeys'
import { apiBaseUrl } from '../../../hooks/useCurrenciesApi'

type ApiResponse = {
  id: string
  login_id: string
  referral_link: string
}

const useGetUserAccount = (address?: string) => {
  const wallet = useSettingsStore((s) => s.wallet)

  return useQuery<ApiResponse>({
    queryKey: queryKeys.userAccount(address ?? (wallet?.address || '')),
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/user_account/get_account_by_wallet_address`)

      url.searchParams.append('wallet_address', wallet?.address || '')

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
    enabled: Boolean(wallet),
  })
}

export default useGetUserAccount
