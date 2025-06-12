import React, { useMemo } from "react"

import { useCurrencyFormatter } from "@shotgun/hooks"
import { useGetTokenPriceQuery } from "@shotgun/hooks/swap"

import { SwapToken } from "@shotgun/types/swap"
import { cn } from "@shotgun/utils"
import { formatPercentage } from "@shotgun/utils/format"

import { executionApiBaseUrl } from "~/constants"

const TokenPricesCard = ({
  showSettings,
  sellToken,
  buyToken,
}: {
  showSettings: boolean
  sellToken: SwapToken
  buyToken: SwapToken
}) => {
  const { formatCurrency } = useCurrencyFormatter()

  const { data: buyTokenData } = useGetTokenPriceQuery(executionApiBaseUrl, buyToken.address)
  const { data: sellTokenData } = useGetTokenPriceQuery(executionApiBaseUrl, sellToken.address)

  const { sellTokenChange, buyTokenChange } = useMemo(() => {
    return {
      sellTokenChange: (sellTokenData?.price_change_24h ?? 0) * 100,
      buyTokenChange: (buyTokenData?.price_change_24h ?? 0) * 100,
    }
  }, [sellTokenData, buyTokenData])

  return (
    <div
      className={cn(
        "transition-all duration-300 ease-in-out",
        showSettings ? "-translate-x-[calc(50%+10px)]" : "translate-x-0",
        "bg-card z-20 mt-5 flex items-center justify-between rounded-xl p-3"
      )}
    >
      <div className="flex items-center gap-1">
        <p>{sellToken.denom}</p>
        <p>≈ {formatCurrency(sellToken.price ?? 0)}</p>

        {sellTokenChange !== 0 ? (
          <p className={cn(sellTokenChange > 0 ? "text-positive" : "text-destructive")}>
            ({formatPercentage(sellTokenChange)})
          </p>
        ) : (
          <p className="text-muted-foreground">-- / --</p>
        )}
      </div>

      <div className="flex items-center gap-1">
        <p>{buyToken.denom}</p>
        <p>≈ {formatCurrency(buyToken.price ?? 0)}</p>

        {buyTokenChange !== 0 ? (
          <p className={cn(buyTokenChange > 0 ? "text-positive" : "text-destructive")}>
            ({formatPercentage(buyTokenChange)})
          </p>
        ) : (
          <p className="text-muted-foreground">-- / --</p>
        )}
      </div>
    </div>
  )
}

export default TokenPricesCard
