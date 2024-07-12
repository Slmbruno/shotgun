import { useQuery } from '@tanstack/react-query'

import handleApiResponse from '../../../../utils/api'
import { queryKeys } from '../../../overview/queryKeys'
import { apiBaseUrl } from '../../../../hooks/useCurrenciesApi'

type Favorites = {
  id: string
  list_users: string[]
  name: string
  wallet_address: string
}

const useFavoritesList = (wallet_address: string) => {
  return useQuery<Favorites[]>({
    queryKey: queryKeys.favoritesList(wallet_address),
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/favorites/get_favorites_lists_by_wallet_address`)

      url.searchParams.append('wallet_address', wallet_address)

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
  })
}

export default useFavoritesList
