import { useQuery } from '@tanstack/react-query'

import handleApiResponse from '../../../utils/api'
import { useSettingsStore } from '../../../stores'
import { queryKeys } from '../../overview/queryKeys'
import { apiBaseUrl } from '../../../hooks/useCurrenciesApi'

//TODO: pass to different file
export type Favorites = {
  id: string
  list_users: string[]
  name: string
  wallet_address: string
}

const useGetFavoritesList = () => {
  const wallet = useSettingsStore((s) => s.wallet)

  return useQuery<Favorites[]>({
    queryKey: queryKeys.favoritesList(wallet?.address || ''),
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/favorites/get_favorites_lists_by_wallet_address`)

      url.searchParams.append('wallet_address', wallet?.address || '')

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },

    enabled: Boolean(wallet),
  })
}

export default useGetFavoritesList
