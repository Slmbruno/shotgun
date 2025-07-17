import { useEffect, useMemo, useState } from "react"

import { useGetSolanaWalletTokenBalancesQuery } from "@shotgun/hooks/pulsar"

import { JupToken } from "../_components/jup"

import { SwapToken } from "@shotgun/types/swap"

import { env } from "~/env"

const useBuySellTokens = (swapWallet: string) => {
  const [buyTokens, setBuyTokens] = useState<SwapToken[]>([])
  const [isBuyTokensLoading, setIsBuyTokensLoading] = useState(true)

  const { data: tokenBalances, isLoading: isSellTokensLoading } =
    useGetSolanaWalletTokenBalancesQuery(env.NEXT_PUBLIC_PULSAR_API_URL, {
      address: swapWallet,
      authToken: env.NEXT_PUBLIC_PULSAR_AUTH_TOKEN!,
    })

  const sellTokens: SwapToken[] = useMemo(
    () =>
      Object.entries(tokenBalances ?? {}).map(([address, token]) => ({
        address,
        name: token.metadata?.name ?? token.metadata?.["name:"] ?? "",
        denom: token.metadata?.symbol ?? "",
        image: decodeURIComponent(token.metadata?.image ?? ""),
        price: token.price,
        amount: Number(token.balance),
        price_change_24h: null,
        decimals: token.decimals ?? 0,
        holders: null,
      })),
    [tokenBalances]
  )

  useEffect(() => {
    const getBuyTokens = async () => {
      setIsBuyTokensLoading(true)

      try {
        const res = await fetch(`https://datapi.jup.ag/v1/assets/search?query=`)
        const data = (await res.json()) as JupToken[]

        const tokens: SwapToken[] = data.map((token) => ({
          address: token.id,
          name: token.name,
          denom: token.symbol,
          image: decodeURIComponent(token.icon),
          price: token.usdPrice,
          amount: 0,
          price_change_24h: token.stats24h.priceChange,
          decimals: token.decimals,
          holders: null,
        }))

        setBuyTokens(tokens)
      } finally {
        setIsBuyTokensLoading(false)
      }
    }

    void getBuyTokens()
  }, [])

  return { buyTokens, sellTokens, isBuyTokensLoading, isSellTokensLoading }
}

export default useBuySellTokens
