import { useEffect, useMemo, useState } from "react"

import { JupToken } from "../_components/jup"
import { useWalletBalancesStore } from "~/app/trade/spot/_components/useWalletBalancesStore"
import useWalletDataClient from "~/app/trade/spot/_components/useWalletData"

import { SwapToken } from "@shotgun/types/swap"

const useBuySellTokens = (swapWallet: string) => {
  const [buyTokens, setBuyTokens] = useState<SwapToken[]>([])
  const [isBuyTokensLoading, setIsBuyTokensLoading] = useState(true)

  const walletBalances = useWalletBalancesStore((s) => s.balances)
  const { isLoadingBalances: isSellTokensLoading } = useWalletDataClient()

  const sellTokens: SwapToken[] = useMemo(
    () =>
      Object.entries(walletBalances[swapWallet] ?? {}).map(([address, token]) => ({
        address,
        name: token.metadata?.name ?? "",
        denom: token.metadata?.symbol ?? "",
        image: decodeURIComponent(token.metadata?.image ?? ""),
        price: token.price,
        amount: Number(token.balance),
        price_change_24h: null,
        decimals: token.decimals ?? 0,
        holders: null,
      })),
    [swapWallet, walletBalances]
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
