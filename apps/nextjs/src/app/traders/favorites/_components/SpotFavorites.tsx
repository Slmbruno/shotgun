"use client"

import { Sparkles } from "lucide-react"

import useFavoritesQueryState from "../_hooks/useFavoritesQueryState"
import { useCurrencyFormatter } from "@shotgun/hooks"

import { Card, CardHeader, CardTitle } from "~/components/Card"
import { FeatureEnabled } from "~/components/FeatureEnabled"
import { Image } from "~/components/ui"
import { WalletTrackerPanel } from "~/components/WalletTracker"

import { useIsDesktop } from "~/context/ScreenWidthProvider"
import mockdata2 from "../mockdata2.json"
import FavoritesCard from "./FavoritesCard"
import FavoritesSpotTable from "./FavoritesSpotTable"

const SpotFavorites = () => {
  const [{ listIdx }] = useFavoritesQueryState()

  const isDesktop = useIsDesktop()
  const { formatCurrency } = useCurrencyFormatter()

  if (isDesktop) {
    return (
      <div className="flex min-h-0 flex-1 gap-2">
        <div className="flex h-full w-[363px] shrink-0 flex-col gap-2">
          <FavoritesCard />

          <FeatureEnabled featureFlag="DEV_ENV">
            <Card title="Top Buys (7d)" className="flex min-h-0 flex-1 flex-col">
              <CardHeader>
                <CardTitle>
                  <Sparkles className="stroke-foreground-tertiary size-4" />
                  Top Buys (7d)
                </CardTitle>
              </CardHeader>

              {mockdata2.map((token) => (
                <div key={token.token.denom} className="flex justify-between px-4 py-2">
                  <div className="flex items-center gap-3">
                    <Image className="size-5 rounded-full" src={token.token.image} />
                    <p>{token.token.denom}</p>
                  </div>

                  <div className="text-end">
                    <p>{formatCurrency(token.buy_avg_amount)}</p>
                    <p className="text-foreground-tertiary">251 Traders</p>
                  </div>
                </div>
              ))}
            </Card>
          </FeatureEnabled>
        </div>

        <FavoritesSpotTable listIdx={listIdx} />
      </div>
    )
  }

  return <WalletTrackerPanel onClose={() => {}} isPage isInline />
}

export default SpotFavorites
