'use client'

import { toast } from 'sonner'
import { useRouter } from 'next/navigation'
import { useMutation } from '@tanstack/react-query'

import { apiBaseUrl } from '../useCurrenciesApi'
import { MarketKeys } from '../../constants/markets'

type ApiResponse = {
  protocol: MarketKeys
  wallet_address: string
}

const useTraderSearchMutation = () => {
  const router = useRouter()

  return useMutation<ApiResponse[], unknown, { address: string }>({
    mutationFn: async (address) =>
      await fetch(`${apiBaseUrl}/v1/search-traders?address=${address}`).then((res) => {
        if (!res.ok) {
          throw new Error('Address is not valid!')
        }

        return res.json()
      }),
    onSuccess: (data) => {
      if (data.length === 0) {
        toast('Address is not valid!')
        return
      }

      toast('SUCCESS')
      router.push(`/traders/${data[0].wallet_address}?protocol=${data[0].protocol}`)
    },
    onError: () => {
      toast('Address is not valid!')
    },
  })
}

export default useTraderSearchMutation
