import React, { useMemo } from "react"
import { ArrowUpRight } from "lucide-react"

import { useCurrencyFormatter } from "@shotgun/hooks"
import { useGetWalletBalancesQuery } from "@shotgun/hooks/spot"

import { useWalletBalancesStore } from "~/app/trade/spot/_components/useWalletBalancesStore"
import { useWalletDataClient } from "~/app/trade/spot/_components/useWalletData"
import { Card, CardContent } from "~/components/Card"
import { Image, Separator, Skeleton } from "~/components/ui"

import { CHAINS } from "@shotgun/constants/chains"
import { ChainKeys } from "@shotgun/types/chains"
import { PulsarTokenMetadata } from "@shotgun/types/pulsar"
import { formatAmount } from "@shotgun/utils/format"

import { solanaApiBaseUrl } from "~/constants"
import PieChart from "./PieChart"

type Props = {
  selectedWallets: string[]
}

const PortfolioStats = ({ selectedWallets }: Props) => {
  const { formatCurrency } = useCurrencyFormatter()

  const { spotWallets } = useWalletDataClient()
  const portfolioWalletBalances = useWalletBalancesStore((s) => s.balances)
  const isPortfolioLoading = useWalletBalancesStore((s) => s.isPortfolioLoading)

  const isPortfolioWallets = useMemo(
    () => selectedWallets.every((w) => spotWallets.some((s) => s.address === w)),
    [selectedWallets, spotWallets]
  )

  const { data: walletBalancesData, pending: isLoadingWalletBalances } = useGetWalletBalancesQuery(
    solanaApiBaseUrl,
    { addresses: selectedWallets },
    { enabled: isPortfolioWallets }
  )

  const { tokenData, totalAssetsValue, solAssetsValue, totalTokens } = useMemo(() => {
    if (isPortfolioWallets && isLoadingWalletBalances)
      return {
        tokenData: [],
        totalAssetsValue: 0,
        solAssetsValue: { amount: 0, value: 0 },
        totalTokens: 0,
      }

    const walletBalances = isPortfolioWallets ? portfolioWalletBalances : walletBalancesData
    // Aggregate token balances across all wallets
    const aggregatedTokens: Record<
      string,
      {
        balance: number
        decimals: number | null
        price: number | null
        metadata: PulsarTokenMetadata | null
      }
    > = {}

    Object.entries(walletBalances).forEach(([walletAddress, walletTokens]) => {
      if (!selectedWallets.includes(walletAddress)) return

      Object.entries(walletTokens).forEach(([tokenAddress, tokenData]) => {
        if (!aggregatedTokens[tokenAddress]) {
          aggregatedTokens[tokenAddress] = {
            decimals: tokenData.decimals,
            balance: Number(tokenData.balance),
            price: tokenData.price,
            metadata: tokenData.metadata ?? null,
          }
        } else {
          aggregatedTokens[tokenAddress].balance += Number(tokenData.balance)

          if (!aggregatedTokens[tokenAddress].price && tokenData.price) {
            aggregatedTokens[tokenAddress].price = tokenData.price
          }
          if (!aggregatedTokens[tokenAddress].metadata && tokenData.metadata) {
            aggregatedTokens[tokenAddress].metadata = tokenData.metadata
          }
        }
      })
    })

    const parsedData = Object.entries(aggregatedTokens).map(([address, value]) => {
      const usdValue = (value.price ?? 0) * value.balance

      return {
        denom: value.metadata?.symbol,
        usdValue,
        amount: value.balance,
        address,
        image: value.metadata?.image,
      }
    })

    const totalAssetsValue = parsedData.reduce((acc, curr) => acc + curr.usdValue, 0)

    const solAssetsValue = parsedData.reduce(
      (acc, curr) => {
        if (curr.denom === "SOL") {
          return { amount: acc.amount + curr.amount, value: acc.value + curr.usdValue }
        }

        return acc
      },
      { amount: 0, value: 0 }
    )

    const mappedEntries = parsedData
      .filter((entry) => entry.denom !== "SOL" && entry.usdValue > 0)
      .sort((a, b) => b.usdValue - a.usdValue)
      .slice(0, 6)
      .map((entry) => ({
        ...entry,
        x: entry.amount,
        y: entry.usdValue,
        label: entry.denom,
        address: entry.address,
      }))

    return {
      tokenData: mappedEntries,
      totalTokens: parsedData.length,
      totalAssetsValue,
      solAssetsValue,
    }
  }, [
    isLoadingWalletBalances,
    isPortfolioWallets,
    portfolioWalletBalances,
    selectedWallets,
    walletBalancesData,
  ])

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
              <Image
                alt=""
                key={ChainKeys.SOLANA}
                width={16}
                height={16}
                src={CHAINS[ChainKeys.SOLANA]?.image}
                className="size-4 shrink-0 rounded-full"
              />
            </div>
          </div>
        </div>

        <div>
          <p>
            {isPortfolioLoading ? (
              <Skeleton className="h-4 w-14" />
            ) : (
              <span className="text-2xl font-semibold">{formatCurrency(totalAssetsValue)}</span>
            )}
          </p>

          <div className="mt-3 flex flex-col sm:flex-row lg:flex-col xl:flex-row xl:items-center">
            <p className="text-foreground-tertiary flex flex-1 items-center gap-1 text-xs whitespace-nowrap">
              Token Balance:{" "}
              <span className="text-foreground-secondary font-medium xl:hidden 2xl:block">
                {totalTokens} Tokens
              </span>
              {formatCurrency(totalAssetsValue - solAssetsValue.value, { abbreviate: true })}
            </p>

            <Separator orientation="vertical" className="mx-2 h-3 lg:hidden xl:block" />

            <p className="text-foreground-tertiary flex flex-1 items-center gap-1 text-xs whitespace-nowrap">
              SOL Balance:{" "}
              <span className="text-foreground-secondary flex items-center gap-1 font-medium xl:hidden 2xl:flex">
                <Image src="/Solana.svg" alt="SOL" width={10} height={10} />
                {formatAmount(solAssetsValue.amount, { decimals: 2 })}
              </span>
              ({formatCurrency(solAssetsValue.value, { abbreviate: true })})
            </p>
          </div>

          <Separator className="my-4" />

          <PieChart
            data={tokenData}
            totalValue={totalAssetsValue - solAssetsValue.value}
            isLoading={isPortfolioLoading}
          />
        </div>
      </CardContent>
    </Card>
  )
}
export default PortfolioStats
