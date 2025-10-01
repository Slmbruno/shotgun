"use client"

import { useRouter } from "next/navigation"
import { ArrowUpRight, StarIcon, X } from "lucide-react"

import { useFavoriteAssets } from "../hooks"
import { useCurrencyFormatter } from "@shotgun/hooks"

import { buttonVariants } from "~/components/ui/Button"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { cn } from "@shotgun/utils"
import { formatPercentage } from "@shotgun/utils/format"

import useSpotTradingStore from "../useSpotTradingStore"

export const WatchlistBar = () => {
  const [favoriteAssets, setFavoriteAssets] = useFavoriteAssets()

  const router = useRouter()
  const { formatCurrency } = useCurrencyFormatter()

  const watchlist = useSpotTradingStore((s) => s.watchlist)

  return (
    <div className="top-header bg-background h-watchlist-bar fixed inset-x-0 z-10 hidden items-center gap-x-3 border-y px-6 lg:flex">
      <StarIcon className="stroke-primary-yellow fill-primary-yellow size-3" />

      {favoriteAssets.map((asset) => {
        const price = watchlist[asset.address]?.price ?? 0
        const priceChange = watchlist[asset.address]?.price_change ?? 0

        return (
          <div
            key={asset.address}
            className={cn(
              buttonVariants({ variant: "ghost", size: "sm" }),
              "group cursor-pointer px-2 text-xs"
            )}
            onClick={() => router.push(`/trade/spot?token=${asset.address}`)}
          >
            <p className="group-hover:underline">{asset.denom}</p>
            <div className="text-foreground-tertiary ml-1 flex gap-2 font-medium">
              {formatCurrency(price, {
                abbreviate: true,
                precision: 4,
              })}
              <div
                className={cn("flex items-center gap-1", {
                  "text-destructive": priceChange < 0,
                  "text-positive": priceChange > 0,
                })}
              >
                <ArrowUpRight
                  className={cn("size-3", {
                    "rotate-90": priceChange < 0,
                  })}
                />
                {formatPercentage(Math.abs(priceChange))}
              </div>

              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    className="opacity-0 group-hover:opacity-100"
                    onClick={(e) => {
                      e.stopPropagation()
                      setFavoriteAssets(favoriteAssets.filter((a) => a.address !== asset.address))
                    }}
                  >
                    <X className="stroke-foreground-secondary hover:stroke-foreground size-3" />
                  </button>
                </TooltipTrigger>
                <TooltipContent>Remove {asset.denom} from watchlist</TooltipContent>
              </Tooltip>
            </div>
          </div>
        )
      })}
    </div>
  )
}
