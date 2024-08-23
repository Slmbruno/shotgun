import { toast } from 'sonner'
import { useMutation, useQueryClient } from '@tanstack/react-query'

import { queryKeys } from '../../overview/queryKeys'
import { apiBaseUrl } from '../../../hooks/useCurrenciesApi'
import handleApiResponse, { ApiError } from '../../../utils/api'

type InputArgs = {
  commentId: string
}

// TODO => optimistic update
const useDeleteCommentListMutation = () => {
  const queryClient = useQueryClient()

  return useMutation<unknown, ApiError, InputArgs>({
    mutationFn: async ({ commentId }) => {
      const url = new URL(`${apiBaseUrl}/user_account/delete_comment`)

      url.searchParams.append('comment_id', commentId)

      const res = await fetch(url.toString(), {
        method: 'DELETE',
        headers: {
          accept: 'application/json',
          'Content-Type': 'application/json',
        },
      })

      return handleApiResponse(res)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.recentComments })
      toast('Comment deleted successfully')
    },
  })
}

export default useDeleteCommentListMutation
