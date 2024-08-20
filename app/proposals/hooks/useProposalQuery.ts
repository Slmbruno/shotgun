import { useQuery } from '@tanstack/react-query'

import { Proposal } from '../types'
import { queryKeys } from '../constants/queryKeys'
import { useSettingsStore } from '../../../stores'
import { apiBaseUrl } from '../../../hooks/useCurrenciesApi'
import handleApiResponse from '../../../utils/api'

const useProposalQuery = (id: string) => {
  const connectedWallet = useSettingsStore((s) => s.wallet)

  return useQuery<Proposal>({
    queryKey: queryKeys.proposal(id),
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/proposals/${id}`)

      if (connectedWallet) {
        url.searchParams.append('wallet_address', connectedWallet.address.toString())
      }

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
  })
}

export default useProposalQuery
