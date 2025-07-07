import React, { useCallback, useMemo } from "react"
import { Crosshair, Zap } from "lucide-react"

import { Button } from "~/components/ui"

import { CurveStatus } from "@shotgun/types/trending"
import { cn } from "@shotgun/utils"
import { formatAmount } from "@shotgun/utils/format"
import { useSettingsStore } from "@shotgun/zustand"
import { TPageKey } from "@shotgun/zustand/useSettingsStore"

type Props = {
  address: string
  className?: string
  isMigrating?: boolean
  trenchType?: CurveStatus | null
  pageKey: TPageKey
}

const BuyCell = React.memo(
  ({ className = "", isMigrating = false, trenchType, pageKey }: Props) => {
    const presets = useSettingsStore((s) => s.trading.presets)
    const selectedPreset = useSettingsStore((s) => s.trading.selectedPreset)
    const trenchPresets = useSettingsStore((s) => s.trading.trenchPreset)

    const activePreset = trenchType ? trenchPresets[trenchType] : selectedPreset

    const amount = useSettingsStore((s) => s.trading.amount[pageKey])

    // const batchSwapMutation = useBatchSwapMutation(executionApiBaseUrl)

    // Memoize the formatted amount to prevent recalculation on every render
    const formattedAmount = useMemo(
      () => formatAmount(amount, { abbreviate: true, precision: 2 }),
      [amount]
    )

    const onSubmit = useCallback(() => {
      const preset = presets[activePreset].buy
      console.log("buy with preset", amount, activePreset, preset)
      return
      // if (!activeWallets.length) {
      //   toast.error("No active wallets")
      //   return
      // }

      // const args = activeWallets.map((wallet) => ({
      //   wallet_address: wallet,
      //   amountWithDecimals: amount * 10 ** 9,
      //   from_token: SOL_ADDRESS,
      //   to_token: address,
      //   preset,
      // }))

      // txProcessingToaster()

      // batchSwapMutation.mutate(args)
    }, [amount, presets, activePreset])

    return (
      <Button
        onClick={(e) => {
          e.stopPropagation()
          onSubmit()
        }}
        variant={isMigrating ? "outline" : "execution"}
        disabled={isMigrating}
        className={cn(
          "text-primary hover:bg-primary hover:text-background group flex w-full items-center gap-0 transition-colors",
          className
        )}
      >
        {isMigrating ? (
          <Crosshair className="size-3 shrink-0 opacity-60" />
        ) : (
          <Zap className="fill-primary stroke-primary group-hover:fill-background group-hover:stroke-background size-3 shrink-0 opacity-60 transition-colors" />
        )}
        {/* TODO */}
        <div className="bg-primary group-hover:bg-background mr-1 ml-2.5 h-[14px] w-[14px] transition-all [-webkit-mask:url('/Sol-green.svg')_no-repeat_center/contain] [mask:url('/Sol-green.svg')_no-repeat_center/contain]" />
        <p className="text-base font-medium">{formattedAmount}</p>
      </Button>
    )
  }
)

BuyCell.displayName = "BuyCell"

export default BuyCell
