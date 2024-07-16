import { useQuery } from '@tanstack/react-query'

import { Proposal } from '../types'
import { queryKeys } from '../constants/queryKeys'
import { useSettingsStore } from '../../../stores'
import { apiBaseUrl } from '../../../hooks/useCurrenciesApi'

const useProposalQuery = (id: string) => {
  const connectedWallet = useSettingsStore((s) => s.wallet)

  const walletQueryParam = connectedWallet
    ? `wallet_address=${connectedWallet.address}&chain=${connectedWallet.address}`
    : ''

  return useQuery<Proposal>({
    queryKey: queryKeys.proposal(id),
    queryFn: () =>
      fetch(`${apiBaseUrl}/proposals/${id}?${walletQueryParam}`).then((res) => {
        if (!res.ok) {
          return null
        }

        return res.json()
      }),
  })
}

export default useProposalQuery
