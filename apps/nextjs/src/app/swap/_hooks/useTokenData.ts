import { useCallback, useEffect, useMemo, useState } from "react"

import {
  useTokenPrices,
  useTokenSearchByTokenAddressQuery,
  useTokensSearchQuery,
} from "@shotgun/hooks/swap"

import { BuyToken } from "~/app/swap/_components/TokenSelectDialog"

import { ExecutionToken } from "@shotgun/types/execution"
import { useAccountStore } from "@shotgun/zustand"

import { apiBaseUrl } from "~/constants"

const MAX_TOKENS = 10
const SOL_ADDRESS = "So11111111111111111111111111111111111111112"
const USDC_ADDRESS = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v"

const useTokenData = (walletBalances: { balances: Record<string, number> } | undefined) => {
  const [tokenData, setTokenData] = useState<ExecutionToken[]>([])
  const [sellToken, setSellToken] = useState<BuyToken | null>(null)
  const [buyToken, setBuyToken] = useState<BuyToken | null>(null)

  const authToken = useAccountStore((s) => s.authToken)

  const { data: solTokens } = useTokensSearchQuery(apiBaseUrl, "sol")
  const { data: usdcToken } = useTokenSearchByTokenAddressQuery(apiBaseUrl, USDC_ADDRESS)

  const tokenAddresses = useMemo(
    () => Object.keys(walletBalances?.balances ?? {}).slice(0, MAX_TOKENS),
    [walletBalances?.balances]
  )
  const { data: tokenPrices } = useTokenPrices(apiBaseUrl, [
    ...tokenAddresses,
    SOL_ADDRESS,
    USDC_ADDRESS,
  ])

  const fetchTokenData = useCallback(async () => {
    try {
      const results = await Promise.all(
        tokenAddresses.map(async (address) => {
          const url = new URL(`${apiBaseUrl}/execution/api/tokens/get/${address}`)

          const res = await fetch(url.toString(), {
            headers: {
              accept: "application/json",
              "Content-Type": "application/json",
              Authorization: `Bearer ${authToken}`,
            },
          })

          if (!res.ok) return null
          return (await res.json()) as ExecutionToken
        })
      )
      return results.filter((token): token is ExecutionToken => token !== null)
    } catch (err) {
      console.error("Failed to fetch token data:", err)
      return []
    }
  }, [tokenAddresses, authToken])

  useEffect(() => {
    void fetchTokenData().then(setTokenData)
  }, [fetchTokenData])

  useEffect(() => {
    if (!buyToken && usdcToken && tokenPrices?.prices) {
      const address = usdcToken.address ?? ""

      setBuyToken({
        ...usdcToken,
        market: usdcToken.name,
        amount: walletBalances?.balances[address] ?? 0,
        price: tokenPrices.prices[address] ?? 0,
        address,
        priceChange: usdcToken.coingecko_data?.price_change_1d ?? null,
        image: undefined,
      })
    }
  }, [buyToken, tokenData, tokenPrices?.prices, usdcToken, walletBalances?.balances])

  useEffect(() => {
    const solToken = solTokens?.find((token) => token.denom === "SOL")

    if (solToken && !tokenData.some((token) => token.denom === "SOL") && tokenPrices?.prices) {
      setTokenData((prev) => [solToken, ...prev])
      setSellToken({
        ...solToken,
        address: SOL_ADDRESS,
        market: solToken.name,
        amount: walletBalances?.balances.SOL ?? 0,
        price: tokenPrices.prices[SOL_ADDRESS] ?? 0,
        priceChange: solToken.coingecko_data?.price_change_1d ?? null,
        image: undefined,
      })
    }
  }, [solTokens, tokenData, tokenPrices?.prices, walletBalances?.balances])

  return { tokenData, sellToken, setSellToken, buyToken, setBuyToken, tokenPrices }
}

export default useTokenData
