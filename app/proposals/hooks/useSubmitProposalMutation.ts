import { useMutation } from '@tanstack/react-query'

import { ProposalCategory } from '../types'
import { useSettingsStore } from '../../../stores'
import { apiBaseUrl } from '../../../hooks/useCurrenciesApi'
import handleApiResponse from '../../../utils/api'

interface Input {
  title: string
  category: ProposalCategory
  description: string
  urlText?: string
  address?: string
}

interface ApiResponse {
  id: string
}

const useSubmitProposalMutation = () => {
  const connectedWallet = useSettingsStore((s) => s.wallet)

  return useMutation<ApiResponse, any, Input>({
    mutationFn: async ({ title, category, description, urlText, address }) => {
      const url = new URL(`${apiBaseUrl}/proposals`)

      if (connectedWallet) {
        url.searchParams.append('wallet_address', connectedWallet.address.toString())
      }

      url.searchParams.append('category', category)
      url.searchParams.append('title', title)
      url.searchParams.append('description', encodeURIComponent(description))

      address && url.searchParams.append('address', address)
      urlText && url.searchParams.append('urlText', encodeURIComponent(urlText))

      const res = await fetch(url.toString(), {
        method: 'POST',
        headers: {
          accept: 'application/json',
          'Content-Type': 'application/json',
        },
      })

      return handleApiResponse(res)
    },
  })
}

export default useSubmitProposalMutation
