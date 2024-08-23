import { toast } from 'sonner'
import { useMutation, useQueryClient } from '@tanstack/react-query'

import { useSettingsStore } from '../../../stores'
import { queryKeys } from '../../overview/queryKeys'
import { apiBaseUrl } from '../../../hooks/useCurrenciesApi'
import handleApiResponse, { ApiError } from '../../../utils/api'

type InputArgs = {
  comment: string
  parentComment?: string
}

// TODO => optimistic update
const useAddCommentListMutation = () => {
  const queryClient = useQueryClient()

  const wallet = useSettingsStore((s) => s.wallet)

  return useMutation<unknown, ApiError, InputArgs>({
    mutationFn: async ({ comment, parentComment }) => {
      const url = new URL(`${apiBaseUrl}/user_account/new_comment`)

      url.searchParams.append('wallet_address', wallet?.address || '')
      url.searchParams.append('comment', comment)
      if (parentComment) url.searchParams.append('parent_comment', parentComment)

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
      queryClient.invalidateQueries({ queryKey: queryKeys.recentComments })
      toast('Comment created successfully')
    },
  })
}

export default useAddCommentListMutation
