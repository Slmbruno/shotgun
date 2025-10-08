import React from "react"
import { Zap } from "lucide-react"
import SolanaIcon from "public/external/SolanaIcon"

import useSendTransactions from "~/app/trade/spot/_hooks/useSendTransactions"

import useValidateTradeAmount from "~/app/trade/spot/_components/useValidateTradeAmount"
import { Button } from "~/components/ui"

import { OrderType } from "@shotgun/types/execution"
import { CurveStatus } from "@shotgun/types/trending"
import { cn } from "@shotgun/utils"
import { formatAmount } from "@shotgun/utils/format"
import { useAccountStore, useSettingsStore } from "@shotgun/zustand"
import { TPageKey } from "@shotgun/zustand/useSettingsStore"

type Props = {
  token: {
    address: string
    symbol: string
    decimals: number | null
    price: number
    image?: string
  }
  isMigrating?: boolean
  trenchType?: CurveStatus | null
  pageKey: TPageKey
  className?: string
  compact?: boolean
  size?: "sm" | "lg"
}

const BuyCell = React.memo(
  ({
    isMigrating = false,
    token,
    trenchType,
    pageKey,
    className,
    size = "sm",
    compact = false,
  }: Props) => {
    const amount = useSettingsStore((s) => s.trading.amount[pageKey])
    const activeWallets = useAccountStore((s) => s.activeWallets)

    const sendSwapTransactions = useSendTransactions()
    const validate = useValidateTradeAmount(trenchType)

    const onSubmit = async (e: React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
      e.stopPropagation()
      e.preventDefault()

      const tokenInfo = {
        price: token.price,
        address: token.address,
        symbol: token.symbol,
        image: token.image ?? "",
        decimals: token.decimals,
      }

      const res = validate({
        value: amount,
        tradeType: OrderType.BUY,
        tradeMode: "fixed",
        outTokenInfo: tokenInfo,
        wallets: activeWallets,
      })
      if (!res.success) return
      console.log("res", res)

      await sendSwapTransactions({
        validArgs: res.validArgs,
        invalidWallets: res.invalidWallets,
        orderType: OrderType.BUY,
        txSolAmount: Number(amount),
        outTokenInfo: tokenInfo,
      })
    }

    if (isMigrating) return null

    return (
      <Button
        size={size}
        onMouseUp={(e) => {
          e.stopPropagation()
          e.preventDefault()
        }}
        variant={compact ? "positive" : "default"}
        onClick={onSubmit}
        disabled={isMigrating}
        className={cn(
          "group flex w-fit items-center gap-1.5 transition-colors",
          compact ? "text-background!" : "",
          className
        )}
      >
        {compact ? (
          <SolanaIcon className="fill-background size-4" />
        ) : (
          <Zap className="fill-background stroke-background size-3 shrink-0 transition-colors" />
        )}
        <p className="text-base font-medium">
          {formatAmount(amount, { abbreviate: true, precision: 1 })}
          {!compact && <span> SOL</span>}
        </p>
      </Button>
    )
  }
)

BuyCell.displayName = "BuyCell"

export default BuyCell
