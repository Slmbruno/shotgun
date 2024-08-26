import { toast } from 'sonner'
import { useMutation, useQueryClient } from '@tanstack/react-query'

import { useSettingsStore } from '../../../stores'
import { queryKeys } from '../../overview/queryKeys'
import { apiBaseUrl } from '../../../hooks/useCurrenciesApi'
import handleApiResponse, { ApiError } from '../../../utils/api'

type InputArgs = {
  name: string
  favWalletAddress?: string
}

// TODO => optimistic update
const useAddFavoritesListMutation = () => {
  const queryClient = useQueryClient()

  const wallet = useSettingsStore((s) => s.wallet)

  return useMutation<unknown, ApiError, InputArgs>({
    mutationFn: async ({ name, favWalletAddress }) => {
      const url = new URL(`${apiBaseUrl}/favorites/new_list`)

      url.searchParams.append('wallet_address', wallet?.address || '')
      url.searchParams.append('name', name)
      if (favWalletAddress) url.searchParams.append('fav_wallet_address', favWalletAddress)

      const res = await fetch(url.toString(), {
        method: 'POST',
        headers: {
          accept: 'application/json',
          'Content-Type': 'application/json',
        },
      })

      return handleApiResponse(res)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.favoritesList(wallet?.address || '') })
      toast('List created successfully')
    },
  })
}

export default useAddFavoritesListMutation
