import React, { useMemo } from "react"
import { ArrowUpRight } from "lucide-react"

import { useCurrencyFormatter } from "@shotgun/hooks"
import { useGetWalletBalancesQuery } from "@shotgun/hooks/spot"

import { Card, CardContent } from "~/components/Card"
import { Image, Separator, Skeleton } from "~/components/ui"

import { CHAINS } from "@shotgun/constants/chains"
import { ChainKeys } from "@shotgun/types/chains"

import { solanaApiBaseUrl } from "~/constants"
import PieChart from "./PieChart"

type Props = {
  traderAddress: string
  chains: ChainKeys[]
}

const PortfolioStats = ({ traderAddress, chains }: Props) => {
  const { formatCurrency } = useCurrencyFormatter()

  const { data: walletBalances, pending: isLoading } = useGetWalletBalancesQuery(solanaApiBaseUrl, {
    addresses: [traderAddress],
  })

  const { tokenData, totalAssetsValue } = useMemo(() => {
    const parsedData = Object.entries(walletBalances[traderAddress] ?? {}).map(
      ([address, value]) => {
        const usdValue = (value.price ?? 0) * Number(value.balance)

        return { denom: value.metadata?.symbol, usdValue, amount: Number(value.balance), address }
      }
    )

    const totalAssetsValue = parsedData.reduce((acc, curr) => acc + curr.usdValue, 0)

    const mappedEntries = parsedData
      .sort((a, b) => b.usdValue - a.usdValue)
      .slice(0, 6)
      .map((entry) => ({
        ...entry,
        x: entry.amount,
        y: entry.usdValue,
        label: entry.denom,
        address: entry.address,
      }))

    return { tokenData: mappedEntries, totalAssetsValue }
  }, [traderAddress, walletBalances])

  return (
    <Card className="size-full">
      <CardContent className="size-full justify-between">
        <div>
          <div className="mb-3 flex items-center justify-between font-medium whitespace-nowrap">
            <div className="flex items-center gap-2">
              <p className="text-base font-medium">Portfolio</p>
              <div className="text-foreground-tertiary flex items-center gap-1 text-xs opacity-60">
                <p>by Pulsar Finance</p>
                <ArrowUpRight className="size-3" />
              </div>
            </div>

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
        </div>
        <div>
          <p>
            {isLoading ? (
              <Skeleton className="h-4 w-14" />
            ) : (
              <span className="text-2xl font-bold">{formatCurrency(totalAssetsValue)}</span>
            )}
          </p>

          <Separator className="my-4" />

          <PieChart data={tokenData} totalValue={totalAssetsValue} isLoading={isLoading} />
        </div>
      </CardContent>
    </Card>
  )
}
export default PortfolioStats
