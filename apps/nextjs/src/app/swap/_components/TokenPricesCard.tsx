import React, { useEffect, useState } from "react"

import { useCurrencyFormatter } from "@shotgun/hooks"

import { WSOL_ADDRESS } from "@shotgun/types/solana"
import { SwapToken } from "@shotgun/types/swap"
import { cn } from "@shotgun/utils"
import { formatPercentage } from "@shotgun/utils/format"

import { solanaApiBaseUrl } from "~/constants"

function parseTokenAddress(address: string) {
  return address.includes("So1111111") ? WSOL_ADDRESS : address
}

const TokenPricesCard = ({
  showSettings,
  inToken,
  outToken,
}: {
  showSettings: boolean
  inToken: SwapToken
  outToken: SwapToken
}) => {
  const { formatCurrency } = useCurrencyFormatter()

  const [inTokenData, setInTokenData] = useState<{
    price: number
    price_change_24h: number
  } | null>(null)
  const [outTokenData, setOutTokenData] = useState<{
    price: number
    price_change_24h: number
  } | null>(null)

  useEffect(() => {
    const getSolPrice = async (address: string) => {
      console.log("inToken", inToken)
      console.log("outToken", outToken)
      try {
        const res = await fetch(
          `${solanaApiBaseUrl}/tokens/${parseTokenAddress(address)}/price?price_change=true`
        )
        return (await res.json()) as { price: number; price_change_24h: number }
      } catch (error) {
        console.error("Failed to fetch token price:", error)
        return { price: 0, price_change_24h: 0 }
      }
    }

    void getSolPrice(inToken.address).then((data) => setInTokenData(data))
    void getSolPrice(outToken.address).then((data) => setOutTokenData(data))
  }, [inToken, outToken])

  return (
    <div
      className={cn(
        "transition-all duration-300 ease-in-out",
        showSettings ? "lg:-translate-x-[calc(50%+10px)]" : "lg:translate-x-0",
        "bg-card z-20 mt-5 flex items-center justify-between rounded-xl p-3"
      )}
    >
      <div className="flex items-center gap-1">
        <p>{inToken.denom}</p>
        <p>≈ {formatCurrency(inTokenData?.price ?? inToken.price ?? 0)}</p>

        {inTokenData && inTokenData.price_change_24h !== 0 ? (
          <p
            className={cn(inTokenData.price_change_24h > 0 ? "text-positive" : "text-destructive")}
          >
            ({formatPercentage(inTokenData.price_change_24h)})
          </p>
        ) : (
          <p className="text-foreground-tertiary">-- / --</p>
        )}
      </div>

      <div className="flex items-center gap-1">
        <p>{outToken.denom}</p>
        <p>≈ {formatCurrency(outTokenData?.price ?? outToken.price ?? 0)}</p>

        {outTokenData && outTokenData.price_change_24h !== 0 ? (
          <p
            className={cn(outTokenData.price_change_24h > 0 ? "text-positive" : "text-destructive")}
          >
            ({formatPercentage(outTokenData.price_change_24h)})
          </p>
        ) : (
          <p className="text-foreground-tertiary">-- / --</p>
        )}
      </div>
    </div>
  )
}

export default TokenPricesCard
