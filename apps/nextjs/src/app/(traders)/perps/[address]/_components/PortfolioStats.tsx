import React from "react"
import { Separator } from "@radix-ui/react-separator"
import { ArrowUpRight } from "lucide-react"

import { useCurrencyFormatter } from "@shotgun/hooks"
import { useAllocation, useBalances, usePulsarApi } from "@shotgun/hooks/pulsar"

import { Skeleton } from "~/components/ui"

import { ChainKeys } from "@shotgun/types/chains"
import { formatPercentage } from "@shotgun/utils/format"

import { env } from "~/env"
import PieChart from "./PieChart"

type Props = {
  traderAddress: string
  chain: ChainKeys
}

const PortfolioStats = ({ traderAddress, chain }: Props) => {
  const { formatCurrency } = useCurrencyFormatter()

  const pulsarApiQuery = usePulsarApi(
    env.NEXT_PUBLIC_PULSAR_API_PATH,
    traderAddress,
    chain,
    env.NEXT_PUBLIC_PULSAR_AUTH_TOKEN
  )

  const { totalAssets, totalTokens } = useBalances(
    pulsarApiQuery.data?.tokens.stats ?? [],
    pulsarApiQuery.data?.integrations.stats ?? []
  )

  const allocation = useAllocation(
    pulsarApiQuery.data?.tokens.stats ?? [],
    pulsarApiQuery.data?.integrations.stats ?? []
  )

  return (
    <>
      <div className="mb-2 flex items-center justify-between whitespace-nowrap font-bold">
        <p>
          Portfolio Balance{" "}
          <span className="text-xs font-normal text-muted-foreground"> on {chain}</span>
        </p>
        {pulsarApiQuery.isLoading ? (
          <Skeleton className="h-4 w-14" />
        ) : (
          <p>{formatCurrency(totalAssets)}</p>
        )}
      </div>

      <div className="flex items-center justify-between gap-4 whitespace-nowrap">
        <p className="text-[#ABAEB9]">Wallet Tokens</p>

        {pulsarApiQuery.isLoading ? (
          <Skeleton className="h-4 w-24" />
        ) : (
          <p className="text-[#ABAEB9]">
            <span className="mr-2 text-[#777E8C]">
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
        <p className="text-[#ABAEB9]">DeFi Holdings</p>

        {pulsarApiQuery.isLoading ? (
          <Skeleton className="h-4 w-24" />
        ) : (
          <p className="text-[#ABAEB9]">
            <span className="mr-2 text-[#777E8C]">
              (
              {formatPercentage(
                totalAssets - totalTokens !== 0
                  ? ((totalAssets - totalTokens) / totalAssets) * 100
                  : 0,
                {
                  precision: 2,
                }
              )}
              )
            </span>
            {formatCurrency(totalAssets - totalTokens)}
          </p>
        )}
      </div>

      <Separator className="my-4" />

      <div className="flex items-center justify-between gap-4 whitespace-nowrap">
        <p className="font-bold">Token Allocation</p>
        <a
          href={`${env.NEXT_PUBLIC_PULSAR_BASE_URL}?active=${traderAddress}`}
          target="_blank"
          rel="noopener noreferer"
          className="flex items-center gap-1 text-[#777E8C]"
        >
          Pulsar Finance
          <ArrowUpRight size={12} />
        </a>
      </div>

      <PieChart
        data={allocation.tokens}
        totalValue={allocation.totalValue}
        isLoading={pulsarApiQuery.isLoading}
      />
    </>
  )
}
export default PortfolioStats
