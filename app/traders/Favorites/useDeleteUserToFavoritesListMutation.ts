import { useMutation, useQueryClient } from '@tanstack/react-query'

import { Favorites } from './useGetFavoritesList'
import handleApiResponse from '../../../utils/api'
import { useSettingsStore } from '../../../stores'
import { queryKeys } from '../../overview/queryKeys'
import { apiBaseUrl } from '../../../hooks/useCurrenciesApi'

type InputArgs = {
  list_id: string
  address: string
}

const useDeleteUserToFavoritesListMutation = () => {
  const wallet = useSettingsStore((s) => s.wallet)

  const queryClient = useQueryClient()

  return useMutation<Favorites[], any, InputArgs>({
    mutationFn: async ({ list_id, address }) => {
      const url = new URL(`${apiBaseUrl}/favorites/delete_favorite_user_from_list`)

      url.searchParams.append('list_id', list_id)
      url.searchParams.append('wallet_address', address)

      const res = await fetch(url.toString(), {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
      })

      return handleApiResponse(res)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.favoritesList(wallet?.address || '') })
    },
  })
}

export default useDeleteUserToFavoritesListMutation
