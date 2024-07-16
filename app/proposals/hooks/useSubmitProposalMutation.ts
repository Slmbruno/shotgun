import { useMutation } from '@tanstack/react-query'

import { ProposalCategory } from '../types'
import { useSettingsStore } from '../../../stores'
import { apiBaseUrl } from '../../../hooks/useCurrenciesApi'

interface Input {
  title: string
  category: ProposalCategory
  description: string
  url?: string
  address?: string
}

interface ApiResponse {
  id: string
}

const useSubmitProposalMutation = () => {
  const connectedWallet = useSettingsStore((s) => s.wallet)

  return useMutation<ApiResponse, any, Input>({
    mutationFn: async ({ title, category, description, url, address }) =>
      fetch(
        `${apiBaseUrl}/proposals?category=${category}&wallet_address=${connectedWallet?.address}&chain=${connectedWallet?.address}&title=${title}&description=${encodeURIComponent(
          description
        )}${url && `&url=${encodeURIComponent(url)}`}&address=${address}`,
        {
          method: 'POST',
          headers: {
            accept: 'application/json',
            'Content-Type': 'application/json',
          },
        }
      ).then((res) => {
        if (res.ok) {
          return res.json()
        } else {
          throw new Error(res.statusText)
        }
      }),
  })
}

export default useSubmitProposalMutation
