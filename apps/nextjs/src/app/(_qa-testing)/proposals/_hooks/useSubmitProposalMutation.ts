import { useMutation } from "@tanstack/react-query"

import handleApiResponse from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { perpsApiBaseUrl } from "~/constants"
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
  const activeWallets = useAccountStore((s) => s.activeWallets)

  return useMutation<ApiResponse, unknown, Input>({
    mutationFn: async ({ title, category, description, urlText, address }) => {
      const url = new URL(`${perpsApiBaseUrl}/proposals`)

      url.searchParams.append("category", category)
      url.searchParams.append("title", title)
      url.searchParams.append("description", encodeURIComponent(description))

      address && url.searchParams.append("address", address)
      urlText && url.searchParams.append("urlText", encodeURIComponent(urlText))
      activeWallets.forEach((wallet) => {
        url.searchParams.append("wallet_address", wallet)
      })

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
