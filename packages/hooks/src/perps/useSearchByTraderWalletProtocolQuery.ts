import { useQuery } from "@tanstack/react-query"

import { PerpsProtocolKeys } from "@shotgun/types/protocols"
import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "./queryKeys"

export type SearchByTraderWalletProtocolQueryArgs = {
  address: string
}

//todo :review
const useSearchByTraderWalletProtocolQuery = (
  baseUrl: string,
  args: SearchByTraderWalletProtocolQueryArgs
) => {
  return useQuery<{ wallet: string; protocol: PerpsProtocolKeys }[]>({
    queryKey: queryKeys.searchByTraderWalletProtocol(args),
    queryFn: async () => {
      const url = new URL(`${baseUrl}/search/by-trader-wallet-protocol`)

      url.searchParams.append("wallet_address", args.address)

      const res = await fetch(url.toString())

      return handleApiResponse(res)
    },
  })
}

export default useSearchByTraderWalletProtocolQuery
