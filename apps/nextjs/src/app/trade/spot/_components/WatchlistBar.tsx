import { ArrowDown, ArrowUp, LineChart, Star } from "lucide-react"

import { useCurrencyFormatter } from "@shotgun/hooks"

import { FeatureEnabled } from "~/components/FeatureEnabled"
import { Separator } from "~/components/ui"

import { cn } from "@shotgun/utils"
import { formatPercentage } from "@shotgun/utils/format"

import useSpotTradingStore from "../useSpotTradingStore"

export const WatchlistBar = () => {
  const { formatCurrency } = useCurrencyFormatter()

  const watchlist = useSpotTradingStore((s) => s.watchlist)

  return (
    <div className="hidden items-center gap-1.5 border-y px-6 py-2 lg:flex">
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
          {Object.entries(watchlist).map(([address, asset]) => (
            <div key={address} className="flex items-center gap-1 text-xs">
              <p className="text-foreground-secondary">{asset.denom}</p>
              <p className="text-foreground-tertiary opacity-60">
                {formatCurrency(asset.price, { abbreviate: true, precision: 4 })}
              </p>

              {asset.price_change > 0 ? (
                <ArrowUp className="stroke-positive size-3" />
              ) : (
                <ArrowDown className="stroke-destructive size-3" />
              )}
              <p
                className={cn(
                  "text-xs",
                  asset.price_change > 0 ? "text-positive" : "text-destructive"
                )}
              >
                {formatPercentage(asset.price_change)}
              </p>
            </div>
          ))}
        </div>
      </>
    </div>
  )
}
