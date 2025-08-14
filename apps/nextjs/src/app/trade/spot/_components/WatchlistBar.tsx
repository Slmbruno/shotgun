import { ArrowDown, ArrowUp, LineChart, Star, X } from "lucide-react"

import { useFavoriteAssets } from "../hooks"
import { useCurrencyFormatter } from "@shotgun/hooks"

import { FeatureEnabled } from "~/components/FeatureEnabled"
import { Button, Separator } from "~/components/ui"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { cn } from "@shotgun/utils"
import { formatPercentage } from "@shotgun/utils/format"

import useSpotTradingStore from "../useSpotTradingStore"

export const WatchlistBar = () => {
  const { formatCurrency } = useCurrencyFormatter()

  const [favoriteAssets, setFavoriteAssets] = useFavoriteAssets()

  const watchlist = useSpotTradingStore((s) => s.watchlist)

  return (
    <div className="hidden w-full items-center gap-1.5 border-y px-6 py-2 lg:flex">
      <div className="flex items-center gap-1">
        <button
          disabled
          className="rounded-xs p-1"
          // onClick={() => setIsWatchlistOpen(!isWatchlistOpen)}
        >
          <Star className="stroke-foreground size-3" />
        </button>

        <FeatureEnabled featureFlag="DEV_ENV">
          <button className="hover:bg-accent rounded-xs p-1">
            <LineChart className="stroke-foreground-tertiary size-3" />
          </button>
        </FeatureEnabled>
      </div>

      <>
        <Separator orientation="vertical" className="h-3" />

        <div className="flex items-center gap-3">
          {favoriteAssets.map((asset) => {
            const price = watchlist[asset.address]?.price ?? 0
            const priceChange = watchlist[asset.address]?.price_change ?? 0

            return (
              <div key={asset.address} className="group flex items-center gap-1 text-xs">
                <p className="text-foreground-secondary">{asset.denom}</p>
                <p className="text-foreground-tertiary opacity-60">
                  {formatCurrency(price, {
                    abbreviate: true,
                    precision: 4,
                  })}
                </p>

                {priceChange > 0 ? (
                  <ArrowUp className="stroke-positive size-3" />
                ) : (
                  <ArrowDown className="stroke-destructive size-3" />
                )}
                <p
                  className={cn("text-xs", priceChange > 0 ? "text-positive" : "text-destructive")}
                >
                  {formatPercentage(priceChange)}
                </p>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="opacity-0 group-hover:opacity-100 hover:bg-transparent"
                      onClick={() =>
                        setFavoriteAssets(favoriteAssets.filter((a) => a.address !== asset.address))
                      }
                    >
                      <X className="stroke-foreground-tertiary size-3" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Remove {asset.denom} from watchlist</TooltipContent>
                </Tooltip>
              </div>
            )
          })}
        </div>
      </>
    </div>
  )
}
