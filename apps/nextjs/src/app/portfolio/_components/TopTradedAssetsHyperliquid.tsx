import React, { useEffect, useState } from "react"
import * as hl from "@nktkas/hyperliquid"

import { fetchTokensMetadata } from "node_modules/@shotgun/hooks/src/perps/hyperliquid/useHyperliquidQuery/fetchTokensMetadata"

import { Card, CardContent } from "~/components/Card"
import Loader from "~/components/Loader"
import { Image } from "~/components/ui"

import { cn } from "@shotgun/utils"

import { perpsApiBaseUrl } from "~/constants"

type Props = {
  fills: hl.Fill[]
}

const TopTradedAssetsHyperliquid = ({ fills }: Props) => {
  const [data, setData] = useState<
    {
      token_denom: string
      trade_count: number
      token: {
        name: string
        denom: string
        image: string
      } | null
    }[]
  >([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function getAssetPos() {
      setIsLoading(true)

      const fillsByCoin: Record<string, hl.Fill[]> = {}

      fills.forEach((fill) => {
        fillsByCoin[fill.coin] = [...(fillsByCoin[fill.coin] ?? []), fill]
      })

      const tokensMetadata = await fetchTokensMetadata(perpsApiBaseUrl, Object.keys(fillsByCoin))

      setData(
        Object.entries(fillsByCoin).map(([coin, fills]) => {
          return {
            token_denom: coin,
            trade_count: fills.length,
            token: tokensMetadata[coin] ?? null,
          }
        })
      )
      setIsLoading(false)
    }

    if (fills.length > 0) {
      void getAssetPos()
    } else {
      setData([])
      setIsLoading(false)
    }
  }, [fills])
  console.log(data)
  return (
    <Card className="size-full h-[314px]">
      <CardContent className="flex size-full flex-col">
        <div className="mb-3 flex items-center justify-between gap-1">
          <h1 className="text-center text-base font-medium">Top Traded Assets</h1>
        </div>

        {isLoading ? (
          <div className="flex size-full items-center justify-center">
            <Loader contained />
          </div>
        ) : (
          <div className="flex flex-col gap-5">
            {data.map((asset, index) => {
              const widthPercentage = (asset.trade_count / fills.length) * 100

              return (
                <div key={index} className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      {index === 0 && (
                        <Image
                          src={asset.token?.image ?? undefined}
                          alt="Bull"
                          width={20}
                          height={20}
                          className="size-5 rounded-full border"
                        />
                      )}
                      <p
                        className={cn(
                          "capitalize",
                          index === 0
                            ? "text-xl font-semibold"
                            : "text-muted-foreground font-medium"
                        )}
                      >
                        {asset.token_denom}
                      </p>
                    </div>

                    <p
                      className={cn(
                        "",
                        index === 0
                          ? "text-base font-semibold"
                          : "text-muted-foreground text-xs font-medium"
                      )}
                    >
                      {asset.trade_count} Trades
                    </p>
                  </div>

                  <div className="bg-input flex h-0.5 w-full shrink-0 rounded-full">
                    <div
                      className={cn(
                        "h-full rounded-l-full",
                        index === 0 ? "bg-primary" : "bg-muted-foreground"
                      )}
                      style={{ width: `${widthPercentage > 0 ? widthPercentage : 0}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export default TopTradedAssetsHyperliquid
