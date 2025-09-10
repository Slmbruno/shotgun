import { useQueries } from "@tanstack/react-query"

import { UserTradeForChart } from "@shotgun/types/account"
import { SpotTransaction } from "@shotgun/types/spot"
import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "./queryKeys"

export type APIWalletTrade = SpotTransaction & {
  fees_paid: number
  pools: string[]
}

export type APIWalletTradeWithTokenAddress = APIWalletTrade & { tokenAddress: string }
export type WalletTradesResponse = {
  trades: APIWalletTrade[]
  next_cursor: string | null
  has_next_page: boolean
}

type MultipleUserTokenTransactionsQueryArgs = {
  address: string
  tokenAddress: string
  cursor?: string
}

export type WalletTransactions = Record<string, UserTradeForChart[]>
export type WalletTransactionsWithMeta = Record<
  string,
  {
    trades: APIWalletTradeWithTokenAddress[]
    next_cursor: string | null
    has_next_page: boolean
  }
>

const useMultipleUserTokenTransactionsQuery = (
  baseUrl: string,
  args: MultipleUserTokenTransactionsQueryArgs[]
) => {
  const batches = []

  for (let i = 0; i < args.length; i += 20) {
    batches.push(args.slice(i, i + 20))
  }

  return useQueries({
    queries: batches.flatMap((batch) =>
      batch.map(({ address, tokenAddress, cursor }) => ({
        queryKey: queryKeys.userTokenTransactions(address, tokenAddress, cursor),
        queryFn: async () => {
          const url = new URL(`${baseUrl}/wallet/${address}/trades/${tokenAddress}`)

          cursor && url.searchParams.set("next_cursor", cursor)

          const res = await fetch(url.toString())

          const data = await handleApiResponse<WalletTradesResponse>(res)

          return { ...data, trades: data.trades.map((trade) => ({ ...trade, tokenAddress })) }
        },
        enabled: !!address && !!tokenAddress,
        retry: false,
      }))
    ),
    combine: (results) => {
      const transactions = results.reduce((acc, result, index) => {
        if (!result.data) return acc

        const address = args[index]?.address

        if (address) {
          acc[address] = result.data
        }

        return acc
      }, {} as WalletTransactionsWithMeta)

      return { data: transactions, pending: results.some((result) => result.isPending) }
    },
  })
}

export default useMultipleUserTokenTransactionsQuery
