import React from "react"
import { User } from "lucide-react"

import { useCurrencyFormatter } from "@shotgun/hooks"
import { useTrendingTokensQuery } from "@shotgun/hooks/trending"

import { SpotAvatar } from "~/app/trenches/_components/SpotAvatar"
import { Cell } from "~/components/tableCells"

import { CurveStatus } from "@shotgun/types/trending"
import { formatAmount } from "@shotgun/utils/format"

import { trenchesApiBaseUrl } from "~/constants"

const TrendingTokensInsights = () => {
  const { data } = useTrendingTokensQuery(trenchesApiBaseUrl, {
    timeframe: "24h",
    sortBy: "market_cap",
  })

  const { formatCurrency } = useCurrencyFormatter()
  return (
    <div className="flex h-full flex-col overflow-y-auto">
      {data?.map((token) => (
        <a
          href={`/trade/spot?token=${token.metadata.address}`}
          key={token.metadata.address}
          className="hover:bg-accent flex items-center justify-between gap-3 px-3 py-2 text-xs"
        >
          <div className="flex items-center gap-2">
            <SpotAvatar
              graduated={token.metadata.curve_status === CurveStatus.GRADUATED}
              address={token.metadata.address}
              size={28}
              token={token.metadata.symbol ?? ""}
              market={token.pool.market}
              percent={token.pool.curve_percent}
              devAddress={token.metadata.dev_address}
              image={token.metadata.image ?? ""}
            />

            <div className="flex flex-col gap-1">
              <p className="font-semibold">{token.metadata.symbol}</p>
              <div className="flex items-center gap-2">
                <p className="text-foreground-tertiary">
                  <span className="opacity-60">MC </span>
                  {formatCurrency(token.pool.market_cap, { abbreviate: true, decimals: 1 })}
                </p>
                <p className="text-foreground-tertiary">
                  <span className="opacity-60">V </span>
                  {formatCurrency(token.pool.volume, { abbreviate: true, decimals: 1 })}
                </p>
                <p className="text-foreground-tertiary flex items-center">
                  <span className="opacity-60">
                    <User className="size-3" />
                  </span>
                  {formatAmount(token.holders.holders, { abbreviate: true, decimals: 0 })}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-1 text-end">
            <p className="">{formatCurrency(token.pool.price, { precision: 2 })}</p>
            <p className="text-foreground-tertiary">
              <Cell
                value={(token.stats.price_change?.["24h"] ?? 0) * 100}
                percentage
                precision={2}
                decimals={2}
              />
            </p>
          </div>
        </a>
      ))}
    </div>
  )
}

export default TrendingTokensInsights
