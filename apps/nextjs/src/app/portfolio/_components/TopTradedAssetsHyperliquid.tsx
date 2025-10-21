import React, { useEffect, useState } from "react"
import * as hl from "@nktkas/hyperliquid"

import { fetchTokensMetadata } from "node_modules/@shotgun/hooks/src/perps/hyperliquid/useHyperliquidQuery/fetchTokensMetadata"

import { Card, CardContent } from "~/components/Card"
import NoDataOverlay from "~/components/NoDataOverlay"
import { Image, Skeleton } from "~/components/ui"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/Select"

import { useAccountStore } from "@shotgun/zustand"

import { useHyperliquidStore } from "~/app/trade/perps/hyperliquid-store"
import { perpsApiBaseUrl } from "~/constants"

type Props = {
  fills: hl.Fill[]
}

const TopTradedAssetsHyperliquid = ({ fills }: Props) => {
  const [sortMode, setSortMode] = useState<"Trades" | "PNL">("Trades")
  const webData2 = useHyperliquidStore((state) => state.webData2)
  const authToken = useAccountStore((s) => s.authToken)
  const [data, setData] = useState<
    {
      token_denom: string
      trade_count: number
      total_pnl: number
      token: {
        name: string
        denom: string
        image: string
      } | null
    }[]
  >([])
  const [isLoading, setIsLoading] = useState(true)
  const [hasInitialDataLoaded, setHasLoadedInitialData] = useState(false)

  useEffect(() => {
    if (!authToken) {
      setData([])
      setIsLoading(true)
      return
    }

    async function getAssetPos() {
      if (!hasInitialDataLoaded) setIsLoading(true)

      const fillsByCoin: Record<string, hl.Fill[]> = {}

      fills.forEach((fill) => {
        fillsByCoin[fill.coin] = [...(fillsByCoin[fill.coin] ?? []), fill]
      })

      const tokensMetadata = await fetchTokensMetadata(perpsApiBaseUrl, Object.keys(fillsByCoin))

      const assetData = Object.entries(fillsByCoin)
        .map(([coin, fills]) => {
          const total_unrealized_pnl =
            webData2?.clearinghouseState.assetPositions
              .filter((p) => p.position.coin === coin)
              .reduce((sum, p) => sum + Number(p.position.unrealizedPnl), 0) ?? 0

          return {
            token_denom: coin,
            trade_count: fills.length,
            total_pnl:
              fills.reduce((sum, f) => sum + Number(f.closedPnl), 0) + total_unrealized_pnl,
            token: tokensMetadata[coin] ?? null,
          }
        })
        .sort((a, b) => {
          if (sortMode === "Trades") {
            return b.trade_count - a.trade_count
          } else {
            return b.total_pnl - a.total_pnl
          }
        })

      setData(assetData)
      if (!hasInitialDataLoaded) {
        setIsLoading(false)
        setHasLoadedInitialData(true)
      }
    }

    if (fills.length > 0) {
      void getAssetPos()
    } else {
      setData([])
      setIsLoading(false)
    }
  }, [fills, sortMode, webData2, hasInitialDataLoaded, authToken])

  return (
    <Card className="h-[314px] w-full">
      <CardContent className="flex size-full flex-col">
        <div className="flex items-center justify-between gap-1">
          <h1 className="text-center text-base font-medium">Top Traded Assets</h1>
          <Select
            value={sortMode}
            onValueChange={(value) => setSortMode(value as "Trades" | "PNL")}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Trades">Trades</SelectItem>
              <SelectItem value="PNL">PNL</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {isLoading ? (
          <>
            <NoDataOverlay />
            <div className="flex flex-col">
              <div className="mt-12 mb-5 flex flex-col gap-1.5 lg:mt-2 lg:mb-16">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Skeleton className="size-5 rounded-full" />
                    <Skeleton className="h-6 w-20" />
                  </div>
                  <Skeleton className="h-4 w-16" />
                </div>
                <Skeleton className="h-0.5 w-full rounded-full" />
              </div>

              <div className="flex flex-col gap-2.5">
                {Array.from({ length: 4 }).map((_, index) => (
                  <div key={index} className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between">
                      <Skeleton className="h-4 w-16" />
                      <Skeleton className="h-3 w-12" />
                    </div>
                    <Skeleton className="h-0.5 w-full rounded-full" />
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : (
          <div className="flex flex-col">
            {data[0] && (
              <div className="mt-12 mb-5 flex flex-col gap-1.5 lg:mt-2 lg:mb-16">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Image
                      src={data[0].token?.image ?? undefined}
                      alt="Bull"
                      width={20}
                      height={20}
                      className="size-5 rounded-full border"
                    />
                    <p className="text-xl font-semibold capitalize">{data[0].token_denom}</p>
                  </div>

                  <p className="text-base font-semibold">
                    {sortMode === "Trades"
                      ? `${data[0].trade_count} Trades`
                      : `${data[0].total_pnl < 0 ? "-" : ""}$${Math.abs(data[0].total_pnl).toFixed(2)}`}
                  </p>
                </div>

                <div className="bg-input flex h-0.5 w-full shrink-0 rounded-full">
                  <div
                    className={`h-full rounded-l-full ${sortMode === "PNL" && data[0].total_pnl < 0 ? "bg-destructive" : "bg-primary"} bg-[linear-gradient(270deg,rgba(7,8,8,0.0001)0%,rgba(7,8,8,0.4)100%)]`}
                    style={{ width: `${(data[0].trade_count / fills.length) * 100}%` }}
                  />
                </div>
              </div>
            )}

            <div className="flex flex-col gap-2.5">
              {data.slice(1, 5).map((asset, index) => (
                <div key={index} className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <p className="text-foreground-tertiary text-sm font-medium capitalize">
                      {asset.token_denom}
                    </p>

                    <p className="text-foreground-tertiary text-xs font-medium">
                      {sortMode === "Trades"
                        ? `${asset.trade_count} Trades`
                        : `$${asset.total_pnl.toFixed(2)} PNL`}
                    </p>
                  </div>

                  <div className="bg-input flex h-0.5 w-full shrink-0 rounded-full">
                    <div
                      className="bg-foreground-secondary h-full rounded-l-full"
                      style={{ width: `${(asset.trade_count / fills.length) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export default TopTradedAssetsHyperliquid
