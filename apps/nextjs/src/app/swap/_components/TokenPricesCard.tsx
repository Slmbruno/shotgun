import React, { useEffect, useMemo } from "react"

import { useCurrencyFormatter } from "@shotgun/hooks"

import { useWatchlist } from "~/app/trade/spot/_components/BuySellWidget/BuySellForm"

import { SwapToken } from "@shotgun/types/swap"
import { cn } from "@shotgun/utils"
import { formatPercentage } from "@shotgun/utils/format"

import useWebsocketClient from "~/app/trade/spot/WebsocketClient"
import { EXECUTION_SOL_ADDRESS } from "./Swap"

function parseTokenAddress(address: string) {
  return address.includes("So1111111") ? EXECUTION_SOL_ADDRESS : address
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

  const { data: watchlist } = useWatchlist()

  const { subscribe, unsubscribe } = useWebsocketClient()

  useEffect(() => {
    subscribe(`price:${parseTokenAddress(inToken.address)}`)
    subscribe(`price:${parseTokenAddress(outToken.address)}`)
    return () => {
      unsubscribe(`price:${parseTokenAddress(inToken.address)}`)
      unsubscribe(`price:${parseTokenAddress(outToken.address)}`)
    }
  }, [inToken.address, outToken.address, subscribe, unsubscribe])

  const { inTokenChange, outTokenChange } = useMemo(() => {
    return {
      inTokenChange: (watchlist?.[parseTokenAddress(inToken.address)]?.price_change ?? 0) * 100,
      outTokenChange: (watchlist?.[parseTokenAddress(outToken.address)]?.price_change ?? 0) * 100,
    }
  }, [watchlist, inToken.address, outToken.address])

  return (
    <div
      className={cn(
        "transition-all duration-300 ease-in-out",
        showSettings ? "-translate-x-[calc(50%+10px)]" : "translate-x-0",
        "bg-card z-20 mt-5 flex items-center justify-between rounded-xl p-3"
      )}
    >
      <div className="flex items-center gap-1">
        <p>{inToken.denom}</p>
        <p>≈ {formatCurrency(inToken.price ?? 0)}</p>

        {inTokenChange !== 0 ? (
          <p className={cn(inTokenChange > 0 ? "text-positive" : "text-destructive")}>
            ({formatPercentage(inTokenChange)})
          </p>
        ) : (
          <p className="text-muted-foreground">-- / --</p>
        )}
      </div>

      <div className="flex items-center gap-1">
        <p>{outToken.denom}</p>
        <p>≈ {formatCurrency(outToken.price ?? 0)}</p>

        {outTokenChange !== 0 ? (
          <p className={cn(outTokenChange > 0 ? "text-positive" : "text-destructive")}>
            ({formatPercentage(outTokenChange)})
          </p>
        ) : (
          <p className="text-muted-foreground">-- / --</p>
        )}
      </div>
    </div>
  )
}

export default TokenPricesCard
