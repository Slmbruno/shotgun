"use client"

import { useMutation } from "@tanstack/react-query"

import handleApiResponse from "@shotgun/utils/api"

import { apiBaseUrl } from "../useCurrenciesApi"

const useTraderSearchMutation = () => {
  return useMutation<string[], unknown, { address: string }>({
    mutationFn: async ({ address }) => {
      const url = new URL(`${apiBaseUrl}/traders/search-traders`)

      url.searchParams.append("address", address.toString())

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
  })
}

export default useTraderSearchMutation
