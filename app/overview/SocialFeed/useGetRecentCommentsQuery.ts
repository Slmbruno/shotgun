import { useQuery } from '@tanstack/react-query'

import handleApiResponse from '../../../utils/api'
import { queryKeys } from '../../overview/queryKeys'
import { apiBaseUrl } from '../../../hooks/useCurrenciesApi'

//TODO: pass to different file
export type Comment = {
  id: string
  wallet_address: string
  comment: string
  timestamp: number
  up_votes: number
  parent_comment: null
  replies: Comment[]
}

const useGetRecentCommentsQuery = () => {
  return useQuery<Comment[]>({
    queryKey: queryKeys.recentComments,
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/user_account/get_recent_comments`)

      url.searchParams.append('offset', '0')
      url.searchParams.append('limit', '10')

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
  })
}

export default useGetRecentCommentsQuery
