import { useQuery } from '@tanstack/react-query'

import { ProposalsGlobalStats } from '../types'
import handleApiResponse from '../../../utils/api'
import { queryKeys } from '../constants/queryKeys'
import { useSettingsStore } from '../../../stores'
import { apiBaseUrl } from '../../../hooks/useCurrenciesApi'

const useProposalsGlobalStatsQuery = () => {
  const connectedWallet = useSettingsStore((s) => s.wallet)

  return useQuery<ProposalsGlobalStats>({
    queryKey: queryKeys.proposalGlobalStats,
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/proposals-global-stats`)

      if (connectedWallet) {
        url.searchParams.append('wallet_address', connectedWallet.address.toString())
      }

      const res = await fetch(url)

      return handleApiResponse(res)
    },
  })
}

export default useProposalsGlobalStatsQuery
