import React from "react"
import { User } from "lucide-react"

import { useCurrencyFormatter } from "@shotgun/hooks"
import { useTrendingTokensQuery } from "@shotgun/hooks/trending"

import { SpotAvatar } from "~/app/trenches/_components/TokenRow"

import { formatPercentage } from "@shotgun/utils/format"

import { solanaApiBaseUrl } from "~/constants"

const TrendingTokensInsights = () => {
  const { data } = useTrendingTokensQuery(solanaApiBaseUrl, "24h")

  const { formatCurrency } = useCurrencyFormatter()
  return (
    <div className="flex h-full flex-col overflow-y-auto">
      {data?.map((token) => (
        <div
          key={token.metadata.address}
          className="flex items-center justify-between gap-3 px-3 py-2 text-xs"
        >
          <div className="flex items-center gap-2">
            <SpotAvatar
              address={token.metadata.address}
              size={28}
              token={token.metadata.symbol ?? ""}
              market={token.pool.market ?? ""}
              percent={token.pool.curve_percent}
              image={token.metadata.image ?? ""}
            />

            <div className="flex flex-col gap-1">
              <p className="font-semibold">{token.metadata.symbol}</p>
              <div className="flex items-center gap-2">
                <p className="text-muted-foreground">
                  <span className="opacity-60">MC </span>
                  {formatCurrency(token.pool.market_cap, { abbreviate: true, decimals: 1 })}
                </p>
                <p className="text-muted-foreground">
                  <span className="opacity-60">V </span>
                  {formatCurrency(token.pool.volume, { abbreviate: true, decimals: 1 })}
                </p>
                <p className="flex items-center text-red-500">
                  <span className="opacity-60">
                    <User className="size-3" />
                  </span>
                  {formatCurrency(0, { abbreviate: true, decimals: 1 })}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-1 text-end">
            <p className="">{formatCurrency(token.pool.price)}</p>
            <p className="text-red-500">{formatPercentage(0)}</p>
          </div>
        </div>
      ))}
    </div>
  )
}

export default TrendingTokensInsights
