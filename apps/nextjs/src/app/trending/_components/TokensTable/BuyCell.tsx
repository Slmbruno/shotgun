import React, { useCallback, useMemo } from "react"
import { CircleCheckBig, Crosshair, Loader, XIcon, Zap } from "lucide-react"
import { TPageKey } from "node_modules/@shotgun/zustand/src/useSettingsStore"
import { toast } from "sonner"

import { useBatchSwapMutation } from "@shotgun/hooks/swap"

import { SOL_ADDRESS } from "~/app/swap/_components/Swap"
import { Button } from "~/components/ui"

import { BlockchainRes } from "@shotgun/types/execution"
import { TrenchType } from "@shotgun/types/trenches"
import { cn } from "@shotgun/utils"
import { formatAmount } from "@shotgun/utils/format"
import { useAccountStore, useSettingsStore } from "@shotgun/zustand"

import { executionApiBaseUrl } from "~/constants"

type SwapResponse = {
  transaction_hash: string
  blockchain_res: BlockchainRes
}

type Props = {
  address: string
  className?: string
  isMigrating?: boolean
  trenchType?: TrenchType
  pageKey: TPageKey
}

const BuyCell = React.memo(
  ({ address, className = "", isMigrating = false, trenchType, pageKey }: Props) => {
    const presets = useSettingsStore((s) => s.trading.presets)
    const activeWallets = useAccountStore((s) => s.activeWallets)
    const selectedPreset = useSettingsStore((s) => s.trading.selectedPreset)
    const trenchPresets = useSettingsStore((s) => s.trading.trenchPreset)

    const activePreset = trenchType ? trenchPresets[trenchType] : selectedPreset

    const amount = useSettingsStore((s) => s.trading.amount[pageKey])

    const batchSwapMutation = useBatchSwapMutation(executionApiBaseUrl)

    // Memoize the formatted amount to prevent recalculation on every render
    const formattedAmount = useMemo(
      () => formatAmount(amount, { abbreviate: true, precision: 2 }),
      [amount]
    )

    const onSubmit = useCallback(() => {
      const preset = presets[activePreset].buyPreset
      console.log("buy with preset", amount, activePreset, preset)
      return
      if (!activeWallets.length) {
        toast.error("No active wallets")
        return
      }

      const args = activeWallets.map((wallet) => ({
        wallet_address: wallet,
        amount,
        from_token: SOL_ADDRESS,
        to_token: address,
        preset,
      }))

      swappingToaster()

      batchSwapMutation.mutate(args, {
        onError: () => {
          toast.error("Swap failed")
        },
        onSuccess: (data) => {
          successToaster(data)
        },
      })
    }, [activeWallets, amount, address, presets, activePreset, batchSwapMutation])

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

export function swappingToaster() {
  return toast.custom(() => (
    <div className="realtive bg-background text-foreground border-border w-full space-y-2 rounded-md border px-4 py-3 shadow-lg sm:w-[var(--width)]">
      <p className="text-base font-semibold">Txs Initialized</p>

      <div className="flex items-center gap-2">
        <Loader size={16} />
        <p className="text-muted-foreground">Processing Transactions</p>
      </div>
    </div>
  ))
}

export function successToaster(data: SwapResponse[]) {
  if (!data.length) return

  const firstTx = data[0]
  const firstValue = firstTx?.blockchain_res.result.value[0]

  return toast.custom((t) => (
    <div className="realtive bg-muted text-foreground border-border w-full space-y-2 rounded-md border p-4 shadow-lg sm:w-[var(--width)]">
      <div className="flex justify-between">
        <div className="space-y-2">
          <p className="text-base font-semibold">
            {data.length} Transaction{data.length > 1 ? "s" : ""} {firstValue?.confirmationStatus}
          </p>
          <p className="text-muted-foreground">
            {/* Successfully swapped {sellAmount} {sellToken?.denom} for {buyAmount} {buyToken?.denom} */}
          </p>
        </div>
        <Button
          variant="ghost"
          className={"group -my-1.5 -me-2 size-8 shrink-0 p-0 hover:bg-transparent"}
          onClick={() => toast.dismiss(t)}
          aria-label="Close banner"
        >
          <XIcon
            size={16}
            className="opacity-60 transition-opacity group-hover:opacity-100"
            aria-hidden="true"
          />
        </Button>
      </div>

      <div className="flex flex-col gap-2">
        {data.map((tx, i) => (
          <div key={tx.transaction_hash} className="flex items-center gap-2">
            <CircleCheckBig className="stroke-positive shrink-0" size={16} aria-hidden="true" />
            <a
              target="_blank"
              rel="noreferrer noopener"
              href={`https://solscan.io/tx/${tx.transaction_hash}`}
              className="text-muted-foreground! hover:text-foreground! underline!"
            >
              View Transaction {i + 1}
            </a>
          </div>
        ))}
      </div>
    </div>
  ))
}

export default BuyCell
