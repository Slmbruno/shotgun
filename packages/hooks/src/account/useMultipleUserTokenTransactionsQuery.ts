import { useQueries } from "@tanstack/react-query"

import { UserTradeForChart } from "@shotgun/types/account"
import handleApiResponse from "@shotgun/utils/api"

import { queryKeys } from "./queryKeys"

type APIWalletTrade = {
  hash: string
  amount: number
  price_usd: number
  price_sol: number
  volume_usd: number
  volume_sol: number
  fees_paid: number
  market_cap_usd: number
  market_cap_sol: number
  kind: "buy" | "sell"
  wallet: string
  time: number
  program: string
  pools: string[]
}

type WalletTradesResponse = {
  trades: APIWalletTrade[]
  next_cursor: string | null
  has_next_page: boolean
}

type WalletQueryArg = {
  address: string
  tokenAddress: string
  cursor?: string
}

export type WalletTransactions = Record<string, UserTradeForChart[]>

export type WalletTransactionsWithMeta = Record<
  string,
  {
    transactions: UserTradeForChart[]
    nextCursor: string | null
    hasNextPage: boolean
  }
>

// Transform APIWalletTrade to UserTradeForChart
const transformApiTradeToUserTradeForChart = (
  trade: APIWalletTrade,
  tokenAddress: string
): UserTradeForChart => ({
  type: trade.kind,
  price_usd: trade.price_usd,
  volume_usd: trade.volume_usd,
  time: trade.time,
  wallet: trade.wallet,
  tx: trade.hash,
  tokenAddress,
})

const useMultipleUserTokenTransactionsQuery = (baseUrl: string, queries: WalletQueryArg[]) => {
  return useQueries({
    queries: queries.map(({ address, tokenAddress, cursor }) => ({
      queryKey: queryKeys.userTokenTransactions(address, tokenAddress, cursor),
      queryFn: async () => {
        const url = new URL(`${baseUrl}/wallet/${address}/trades/${tokenAddress}`)
        if (cursor) url.searchParams.set("next_cursor", cursor)
        const res = await fetch(url.toString())
        const raw = await handleApiResponse<WalletTradesResponse>(res)

        const result: UserTradeForChart[] = raw.trades.map((trade) =>
          transformApiTradeToUserTradeForChart(trade, tokenAddress)
        )
        console.log("Wallet " + address + " - Token " + tokenAddress + " transactions:", result)
        return {
          transactions: result,
          nextCursor: raw.next_cursor,
          hasNextPage: raw.has_next_page,
        }
      },
      enabled: !!address && !!tokenAddress,
      retry: false,
    })),
    combine: (results): { data: WalletTransactionsWithMeta; pending: boolean } => {
      const transactions = results.reduce((acc, result, index) => {
        if (result.data) {
          const address = queries[index]?.address
          if (address) {
            acc[address] = result.data
          }
        }
        return acc
      }, {} as WalletTransactionsWithMeta)

      return { data: transactions, pending: results.some((result) => result.isPending) }
    },
  })
}

export default useMultipleUserTokenTransactionsQuery
