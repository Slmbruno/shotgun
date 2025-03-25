import { useQuery } from "@tanstack/react-query"

import { ChainKeys } from "@shotgun/types/chains"
import handleApiResponse from "@shotgun/utils/api"
import { useAccountStore } from "@shotgun/zustand"

import { queryKeys } from "./queryKeys"

type AffiliateInfo = {
  _id: string
  user_id: string
  name: string
  country: string
  billing_email: string
  phone: string
  address: string
  company_name: string
  tax_id: string
  additional_invoice_info: string
  wallet: {
    address: string
    chain: ChainKeys
  }
}

const useAffiliateInfoQuery = (baseUrl: string) => {
  const authToken = useAccountStore((s) => s.authToken)

  return useQuery<AffiliateInfo>({
    queryKey: queryKeys.affiliateInfo(),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/affiliates/me/info`)

      const res = await fetch(url.toString(), {
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
      })

      return handleApiResponse(res)
    },
    enabled: !!authToken,
  })
}

export default useAffiliateInfoQuery
