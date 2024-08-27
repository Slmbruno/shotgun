import { useQuery } from '@tanstack/react-query'

import handleApiResponse from '../../../utils/api'
import { useSettingsStore } from '../../../stores'
import { queryKeys } from '../../overview/queryKeys'
import { apiBaseUrl } from '../../../hooks/useCurrenciesApi'

// TODO

export type ReferralStats = {
  wallet_address: string
  total_users: number
  total_orders: number
  total_volume: number
  total_points: number
}

const useReferralStatsQuery = () => {
  const wallet = useSettingsStore((s) => s.wallet)

  return useQuery<ReferralStats>({
    queryKey: queryKeys.referralStats(wallet?.address || ''),
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/referrals/user_total_referral_stats`)

      url.searchParams.append('user_address', wallet?.address || '')

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
    enabled: Boolean(wallet),
  })
}

export default useReferralStatsQuery
