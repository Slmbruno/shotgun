import React, { useMemo } from "react"
import { ArrowUpRight } from "lucide-react"

import { useCurrencyFormatter } from "@shotgun/hooks"
import { useGetSolanaWalletTokenBalancesQuery } from "@shotgun/hooks/pulsar"

import { Card, CardContent } from "~/components/Card"
import { Image, Skeleton } from "~/components/ui"

import { CHAINS } from "@shotgun/constants/chains"
import { ChainKeys } from "@shotgun/types/chains"

import { env } from "~/env"
import PieChart from "./PieChart"

type Props = {
  traderAddress: string
  chains: ChainKeys[]
}

const PortfolioStats = ({ traderAddress, chains }: Props) => {
  const { formatCurrency } = useCurrencyFormatter()

  const { data: walletBalances, isLoading } = useGetSolanaWalletTokenBalancesQuery(
    env.NEXT_PUBLIC_PULSAR_API_URL,
    {
      address: traderAddress,
      authToken: env.NEXT_PUBLIC_DEV_ENV ? env.NEXT_PUBLIC_PULSAR_AUTH_TOKEN! : null,
    }
  )

  const { tokenData, totalAssetsValue } = useMemo(() => {
    const parsedData = Object.entries(walletBalances || {}).map(([_, value]) => {
      const usdValue = value.price * Number(value.balance)

      return { denom: value.metadata.symbol, usdValue, amount: Number(value.balance) }
    })

    const totalAssetsValue = parsedData.reduce((acc, curr) => acc + curr.usdValue, 0)

    const mappedEntries = parsedData
      .sort((a, b) => b.usdValue - a.usdValue)
      .slice(0, 6)
      .map((entry) => ({
        ...entry,
        x: entry.amount,
        y: entry.usdValue,
        label: entry.denom,
      }))

    return { tokenData: mappedEntries, totalAssetsValue }
  }, [walletBalances])

  return (
    <Card className="size-full">
      <CardContent className="size-full justify-between">
        <div>
          <div className="mb-3 flex items-center justify-between font-medium whitespace-nowrap">
            <div className="flex items-center gap-2">
              <p>Portfolio Token Balances</p>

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
            {isLoading ? (
              <Skeleton className="h-4 w-14" />
            ) : (
              <p>{formatCurrency(totalAssetsValue)}</p>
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
              className="text-muted-foreground flex items-center gap-1"
            >
              Pulsar Finance
              <ArrowUpRight size={12} />
            </a>
          </div>

          <PieChart data={tokenData} totalValue={totalAssetsValue} isLoading={isLoading} />
        </div>
      </CardContent>
    </Card>
  )
}
export default PortfolioStats
