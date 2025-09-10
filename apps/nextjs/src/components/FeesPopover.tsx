import React from "react"
import { Fuel, HandCoins } from "lucide-react"

import { useCurrencyFormatter } from "@shotgun/hooks"
import { useGetRecommendedBribeQuery } from "@shotgun/hooks/swap"
import useCashbackData from "~/app/rewards/_hooks/useCashbackData"

import { executionApiBaseUrl } from "~/constants"
import { Button } from "./ui"
import { Popover, PopoverContent, PopoverTrigger } from "./ui/Popover"

const FeesPopover = () => {
  const { data: recommendedBribe } = useGetRecommendedBribeQuery(executionApiBaseUrl)

  const { totalCashbackRate } = useCashbackData()
  const { formatCurrency } = useCurrencyFormatter()

  //todo: change formatting fn

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button size="sm" variant="ghost" className="h-6!">
          <HandCoins className="stroke-foreground-secondary size-3" />
          Fees
        </Button>
      </PopoverTrigger>

      <PopoverContent className="w-64">
        <div className="px-3 py-2">
          <p className="text-foreground-tertiary mb-2">Fees Breakdown</p>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1">
                <Fuel className="stroke-foreground-tertiary size-3" />
                <p className="text-foreground-secondary">Rec. Gas Fee</p>
              </div>

              <p>
                {formatCurrency(recommendedBribe?.medium, { abbreviate: true }).replace("$", "")}{" "}
                SOL
              </p>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1">
                <HandCoins className="stroke-foreground-tertiary size-3" />
                <p className="text-foreground-secondary">Rec. Bribe Fee</p>
              </div>

              <p>
                {formatCurrency(recommendedBribe?.medium, { abbreviate: true }).replace("$", "")}{" "}
                SOL
              </p>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1">
                <HandCoins className="stroke-foreground-tertiary size-3" />
                <p className="text-foreground-secondary">Cashback</p>
              </div>

              <p className="text-primary-green">{totalCashbackRate}%</p>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1">
                <HandCoins className="stroke-foreground-tertiary size-3" />
                <p className="text-foreground-secondary">Shotgun Fee</p>
              </div>

              <p>0.5%</p>
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}

export default FeesPopover
