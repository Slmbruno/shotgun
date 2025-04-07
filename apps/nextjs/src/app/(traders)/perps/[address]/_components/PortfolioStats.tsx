import React from "react"
import { ArrowUpRight } from "lucide-react"

import { useCurrencyFormatter } from "@shotgun/hooks"
import { useAllocation, useBalances, usePulsarApi } from "@shotgun/hooks/pulsar"

import { Image, Skeleton } from "~/components/ui"

import { CHAINS } from "@shotgun/constants/chains"
import { ChainKeys } from "@shotgun/types/chains"
import { formatPercentage } from "@shotgun/utils/format"

import { env } from "~/env"
import PieChart from "./PieChart"

type Props = {
  traderAddress: string
  chains: ChainKeys[]
}

const PortfolioStats = ({ traderAddress, chains }: Props) => {
  const { formatCurrency } = useCurrencyFormatter()

  const { data, isLoading } = usePulsarApi(
    env.NEXT_PUBLIC_PULSAR_API_PATH,
    traderAddress,
    chains,
    env.NEXT_PUBLIC_PULSAR_AUTH_TOKEN
  )

  const allocation = useAllocation(data.tokens.stats, data.integrations.stats)
  const { totalAssets, totalTokens } = useBalances(data.tokens.stats, data.integrations.stats)

  return (
    <div className="flex size-full flex-col justify-between">
      <div>
        <div className="mb-3 flex items-center justify-between whitespace-nowrap font-medium">
          <div className="flex items-center gap-2">
            <p>Portfolio Balance</p>

            <div className="flex items-center gap-1">
              {chains.map((chain) => (
                <Image
                  alt=""
                  key={chain}
                  width={16}
                  height={16}
                  src={CHAINS[chain]?.image}
                  className="size-4 shrink-0 rounded-full"
                />
              ))}
            </div>
          </div>
          {isLoading ? <Skeleton className="h-4 w-14" /> : <p>{formatCurrency(totalAssets)}</p>}
        </div>

        <div className="flex items-center justify-between gap-4 whitespace-nowrap">
          <p className="text-muted-foreground">Wallet Tokens</p>

          {isLoading ? (
            <Skeleton className="h-4 w-24" />
          ) : (
            <p className="text-muted-foreground">
              <span className="mr-2 text-muted-foreground">
                (
                {formatPercentage(totalTokens !== 0 ? (totalTokens / totalAssets) * 100 : 0, {
                  precision: 2,
                })}
                )
              </span>
              {formatCurrency(totalTokens)}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between gap-4 whitespace-nowrap">
          <p className="text-muted-foreground">DeFi Holdings</p>

          {isLoading ? (
            <Skeleton className="h-4 w-24" />
          ) : (
            <p className="text-muted-foreground">
              <span className="mr-2 text-muted-foreground">
                (
                {formatPercentage(
                  totalAssets - totalTokens !== 0
                    ? ((totalAssets - totalTokens) / totalAssets) * 100
                    : 0,
                  { precision: 2 }
                )}
                )
              </span>
              {formatCurrency(totalAssets - totalTokens)}
            </p>
          )}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between gap-3 whitespace-nowrap">
          <p>Token Allocation</p>
          <a
            href={`${env.NEXT_PUBLIC_PULSAR_BASE_URL}/portfolio?active=${traderAddress}`}
            target="_blank"
            rel="noopener noreferer"
            className="flex items-center gap-1 text-muted-foreground"
          >
            Pulsar Finance
            <ArrowUpRight size={12} />
          </a>
        </div>

        <PieChart
          data={allocation.tokens}
          totalValue={allocation.totalValue}
          isLoading={isLoading}
        />
      </div>
    </div>
  )
}
export default PortfolioStats
