import { useMutation } from '@tanstack/react-query'

import { useSettingsStore } from '../../../../stores'
import { apiBaseUrl } from '../../../../hooks/useCurrenciesApi'

type ApiResonse = {
  id: string
  wallet_address: string
  name: string
  list_users: string[]
}[]

const useAddFavoriteMutation = () => {
  const wallet = useSettingsStore((s) => s.wallet)

  return useMutation<ApiResonse, any, { list_id: string }>({
    mutationFn: async ({ list_id }) =>
      fetch(
        `${apiBaseUrl}/favorites/new_favorite_user?list_id=${list_id}&wallet_address=${wallet?.address}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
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

export default useAddFavoriteMutation
