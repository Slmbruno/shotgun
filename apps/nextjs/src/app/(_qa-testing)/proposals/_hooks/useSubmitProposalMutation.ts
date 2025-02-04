import { useMutation } from "@tanstack/react-query"

import { apiBaseUrl } from "../../../../hooks/useCurrenciesApi"

import handleApiResponse from "@shotgun/utils/api"

import { useAccountStore } from "../../../../stores"
import { ProposalCategory } from "../types"

interface Input {
  title: string
  category: ProposalCategory
  description: string
  urlText?: string
  address?: string
}

interface ApiResponse {
  id: string
}

const useSubmitProposalMutation = () => {
  const wallet = useAccountStore((s) => s.wallet)

  return useMutation<ApiResponse, unknown, Input>({
    mutationFn: async ({ title, category, description, urlText, address }) => {
      const url = new URL(`${apiBaseUrl}/proposals`)

      url.searchParams.append("category", category)
      url.searchParams.append("title", title)
      url.searchParams.append("description", encodeURIComponent(description))

      address && url.searchParams.append("address", address)
      urlText && url.searchParams.append("urlText", encodeURIComponent(urlText))
      wallet && url.searchParams.append("wallet_address", wallet.address.toString())

      const res = await fetch(url.toString(), {
        method: "POST",
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
        },
      })

      return handleApiResponse(res)
    },
  })
}

export default useSubmitProposalMutation
