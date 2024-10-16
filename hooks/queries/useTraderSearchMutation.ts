"use client"

import { useRouter } from "next/navigation"
import { useMutation } from "@tanstack/react-query"

import handleApiResponse from "../../utils/api"
import { apiBaseUrl } from "../useCurrenciesApi"

const useTraderSearchMutation = () => {
  const router = useRouter()

  return useMutation<string[], unknown, { address: string }>({
    mutationFn: async ({ address }) => {
      const url = new URL(`${apiBaseUrl}/traders/search-traders`)

      url.searchParams.append("address", address.toString())

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
    onSuccess: (data) => {
      router.push(`/traders/${data[0]}`)
    },
  })
}

export default useTraderSearchMutation
