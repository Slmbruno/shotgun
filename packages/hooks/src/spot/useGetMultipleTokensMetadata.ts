import { useQueries } from "@tanstack/react-query"

import { ChainKeys } from "@shotgun/types/chains"
import handleApiResponse from "@shotgun/utils/api"

const BATCH_SIZE = 20

type TokenMetadata = Record<
  string,
  {
    chain: ChainKeys
    token_address: string
    decimals: number | null
    name: string
    denom: string
    image: string
  }
>
type Response = { tokens: TokenMetadata }

const chunkArray = (array: string[], chunkSize: number) => {
  const chunks = []
  for (let i = 0; i < array.length; i += chunkSize) {
    chunks.push(array.slice(i, i + chunkSize))
  }
  return chunks
}

const useGetMultipleTokensMetadata = (baseUrl: string, addresses: string[]) => {
  const batches = chunkArray(addresses, BATCH_SIZE)

  return useQueries({
    queries: batches.map((addresses) => ({
      queryKey: ["get-multiple-tokens-metadata", addresses],
      queryFn: async () => {
        const url = new URL(`${baseUrl}/tokens/multiple`)

        const res = await fetch(url.toString(), {
          method: "POST",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ tokens: addresses }),
        })

        return handleApiResponse<Response>(res)
      },
      enabled: addresses.length > 0,
      staleTime: Infinity,
      gcTime: Infinity,
      refetchOnMount: false,
      refetchOnWindowFocus: false,
    })),
    combine: (results) => ({
      isLoading: results.some((query) => query.isLoading),
      isError: results.some((query) => query.isError),
      data: results.reduce(
        (acc, query) => ({ ...acc, ...query.data?.tokens }),
        {} as TokenMetadata
      ),
    }),
  })
}

export default useGetMultipleTokensMetadata
