import { useQuery } from '@tanstack/react-query'

import handleApiResponse from '../../../utils/api'
import { useSettingsStore } from '../../../stores'
import { queryKeys } from '../../overview/queryKeys'
import { apiBaseUrl } from '../../../hooks/useCurrenciesApi'
import { Tier } from '../../../types'

type ReferralTimeSeries = {
  date: number
  wallet_address: string
  t1_daily_users: number
  t2_daily_users: number
  t1_total_users: number
  t2_total_users: number
  t1_daily_orders: number
  t2_daily_orders: number
  t1_total_orders: number
  t2_total_orders: number
  t1_daily_volume: number
  t2_daily_volume: number
  t1_total_volume: number
  t2_total_volume: number
  t1_daily_points: number
  t2_daily_points: number
  t1_total_points: number
  t2_total_points: number
}

const useReferralTimeSeriesQuery = (tier: Tier) => {
  const wallet = useSettingsStore((s) => s.wallet)

  return useQuery<ReferralTimeSeries[]>({
    queryKey: queryKeys.referralTimeSeries(wallet?.address || '', tier),
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/referrals/user_referral_stats_timeseries`)

      url.searchParams.append('user_address', wallet?.address || '')
      url.searchParams.append('tier', tier)

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
    enabled: Boolean(wallet),
  })
}

export default useReferralTimeSeriesQuery
