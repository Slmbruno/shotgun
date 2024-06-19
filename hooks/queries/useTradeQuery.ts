import { useQuery } from '@tanstack/react-query'

import { Trade } from '../../types'
import { apiBaseUrl } from '../useCurrenciesApi'
import { queryKeys } from '../../constants/queryKeys'

const useTradeQuery = (id: string) => {
  return useQuery<Trade>({
    queryKey: queryKeys.trade(id),
    queryFn: async () =>
      await fetch(`${apiBaseUrl}/v1/trades/${id}`).then((res) => {
        if (!res.ok) {
          throw new Error('Network response was not ok')
        }

        return res.json()
      }),
  })
}

export default useTradeQuery
