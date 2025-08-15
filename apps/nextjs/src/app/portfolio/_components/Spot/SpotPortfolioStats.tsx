import React from "react"

import { useCurrencyFormatter } from "@shotgun/hooks"

import { Card, CardContent } from "~/components/Card"
import { Cell } from "~/components/tableCells"
import { Separator, Skeleton } from "~/components/ui"
import { Badge } from "~/components/ui/Badge"

import { PortfolioSummary } from "@shotgun/types/portfolio"
import { cn } from "@shotgun/utils"
import { formatAmount } from "@shotgun/utils/format"

interface StatsRowProps {
  label: string
  value: React.ReactNode
  isLoading: boolean
}

// TODO: use in similar components
export const StatsRow = ({ label, value, isLoading }: StatsRowProps) => {
  return (
    <div className="flex flex-col gap-1">
      <p className="text-foreground-tertiary text-xs">{label}</p>

      {isLoading ? <Skeleton className="flex h-4 w-32" /> : value}
    </div>
  )
}

const SpotPortfolioStats = ({
  summary,
  isLoading,
}: {
  summary?: PortfolioSummary
  isLoading: boolean
}) => {
  const { formatCurrency } = useCurrencyFormatter()

  return (
    <Card className="size-full">
      <CardContent className="size-full">
        {/* <div
          className={cn("absolute -top-px left-6 z-20 h-0.5 w-1/3", {
            "bg-[linear-gradient(90deg,rgba(43,129,79,0)_0%,rgba(43,129,79,0.5)_50.5%,rgba(43,129,79,0)_100%)]":
              Number(summary?.roi) > 0,
            "bg-[linear-gradient(90deg,rgba(255,0,0,0)_0%,rgba(255,0,0,0.5)_50.5%,rgba(255,0,0,0)_100%)]":
              Number(summary?.roi) < 0,
          })}
        /> */}
        <div
          className={cn("absolute -top-1/3 -left-1/4 h-2/3 w-3/4 blur-[90px]", {
            "bg-positive/15": Number(summary?.roi) > 0,
            "bg-destructive/15": Number(summary?.roi) < 0,
          })}
        />

        <div className="mb-3 flex justify-between">
          <p className="text-base font-medium">Realized PnL</p>
        </div>

        <div className="flex justify-between gap-4">
          <div className="flex w-full flex-col gap-2">
            {isLoading ? (
              <Skeleton className="flex h-8 w-32" />
            ) : (
              <Cell
                value={summary?.realized}
                signed
                className="text-3xl font-semibold! drop-shadow-[0px_0px_6px_#BCFF9E33]"
              />
            )}

            <Badge
              size="sm"
              className="w-fit text-base font-semibold"
              variant={Number(summary?.roi) < 0 ? "destructive" : "positive"}
            >
              ROI: <Cell value={summary?.roi} percentage signed decimals={2} />
            </Badge>
          </div>
        </div>

        <Separator className="my-4" />

        <div className="flex gap-3">
          <div className="flex flex-1 flex-col gap-2.5">
            <StatsRow
              label="Unr. PnL"
              value={
                <div className="flex items-center gap-1.5">
                  <Cell value={summary?.unrealized} signed />
                  <span className="text-xs">
                    <Cell value={summary?.unrealized_roi} percentage decimals={0} signed />
                  </span>
                </div>
              }
              isLoading={isLoading}
            />

            <StatsRow
              label="Wins / Losses"
              value={
                <div className="flex items-end">
                  <p className="pr-2">
                    {Number((summary?.total_losses ?? 0) + (summary?.total_wins ?? 0))}{" "}
                  </p>
                  <p className="text-xxs text-border-secondary">
                    <span className="text-primary-green">{summary?.total_wins}</span>
                    {" / "}
                    <span className="text-primary-red"> {summary?.total_losses}</span>
                  </p>
                </div>
              }
              isLoading={isLoading}
            />

            <StatsRow
              label="Win Rate"
              isLoading={isLoading}
              value={
                <Cell
                  percentage
                  colorCoded={false}
                  className="font-semibold"
                  value={summary?.win_percentage}
                />
              }
            />
          </div>

          <Separator orientation="vertical" />

          <div className="flex flex-1 flex-col gap-2">
            <StatsRow
              label="Total Tokens Traded"
              isLoading={isLoading}
              value={
                <p className="text-foreground-secondary">
                  {formatAmount(summary?.total_tokens_traded, { abbreviate: true, decimals: 0 })}
                </p>
              }
            />
            <StatsRow
              label="Avg. Order"
              isLoading={isLoading}
              value={
                <p className="text-foreground-secondary">
                  {formatCurrency(summary?.average_buy_amount)}
                </p>
              }
            />
            <StatsRow
              label="Total Invested"
              isLoading={isLoading}
              value={
                <p className="text-foreground-secondary">
                  {formatCurrency(summary?.total_invested)}
                </p>
              }
            />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default SpotPortfolioStats
