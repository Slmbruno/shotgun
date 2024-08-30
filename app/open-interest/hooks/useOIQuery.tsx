import { useQuery } from '@tanstack/react-query'

import { OIEntry } from '../types'
import handleApiResponse from '../../../utils/api'
import { queryKeys } from '../../overview/queryKeys'
import { apiBaseUrl } from '../../../hooks/useCurrenciesApi'

type ApiResponse = {
  data: OIEntry[]
  total: number
}

export type OIArgs = {
  offset: number
  limit: number
}

const useOIQuery = (args: OIArgs) => {
  return useQuery<ApiResponse>({
    queryKey: queryKeys.openInterest(args),
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/open-interest`)

      url.searchParams.append('offset', args.offset.toString())
      url.searchParams.append('limit', args.limit.toString())

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
  })
}

export default useOIQuery
