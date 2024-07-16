import { toast } from 'sonner'
import { useMutation } from '@tanstack/react-query'

import { useSettingsStore } from '../../../stores'
import { apiBaseUrl } from '../../../hooks/useCurrenciesApi'
import handleApiResponse from '../../../utils/api'

// TODO => optimistic update
const useCreateUserMutation = () => {
  const wallet = useSettingsStore((s) => s.wallet)

  return useMutation({
    mutationFn: async () => {
      const url = new URL(`${apiBaseUrl}/user_account/new_user_account`)

      url.searchParams.append('login_id', wallet?.address || '')
      url.searchParams.append('wallet_address', wallet?.address || '')
      //   url.searchParams.append('referral')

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
      toast('User created successfully')
    },
  })
}

export default useCreateUserMutation
