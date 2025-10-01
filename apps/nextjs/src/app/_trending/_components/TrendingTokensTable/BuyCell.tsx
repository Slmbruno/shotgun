import React, { useCallback, useRef } from "react"
import { Zap } from "lucide-react"
import SolanaIcon from "public/external/SolanaIcon"
import { toast } from "sonner"

import { SwapArgs } from "~/app/swap/_hooks/swapExecution"

import { txSendFailedToaster } from "~/app/swap/_components/SwapToaster"
import {
  MIN_SOL_BUY_AMOUNT,
  useBatchSwapMutation,
} from "~/app/trade/spot/_components/BuySellWidget/BuySellForm"
import { validateWallets } from "~/app/trade/spot/_components/BuySellWidget/transactions"
import { useWalletDataClient } from "~/app/trade/spot/_components/useWalletData"
import { Button } from "~/components/ui"

import { SOL_ADDRESS, WSOL_ADDRESS } from "@shotgun/types/solana"
import { CurveStatus } from "@shotgun/types/trending"
import { cn } from "@shotgun/utils"
import { formatAmount } from "@shotgun/utils/format"
import { useAccountStore, useSettingsStore } from "@shotgun/zustand"
import { TPageKey } from "@shotgun/zustand/useSettingsStore"

import useTxClient from "../../../../context/TransactionsClientProvider"

type Props = {
  token: {
    address: string
    symbol: string
    decimals: number | null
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
    const presets = useSettingsStore((s) => s.trading.presets)
    const activeWallets = useAccountStore((s) => s.activeWallets)
    const selectedPreset = useSettingsStore((s) => s.trading.selectedPreset)
    const trenchPresets = useSettingsStore((s) => s.trading.trenchPreset)
    const validArgs = useRef<SwapArgs[] | null>(null)
    const invalidWallets = useRef<{ address: string; error: string }[]>([])
    const activePreset = trenchType ? trenchPresets[trenchType] : selectedPreset
    const amount = useSettingsStore((s) => s.trading.amount[pageKey])

    const { sendTx } = useTxClient()
    const { walletBalances } = useWalletDataClient()
    const batchSwapMutation = useBatchSwapMutation()
    // const simulateSwapMutation = useSimulateSwapMutation(executionApiBaseUrl)

    const validateSwap = useCallback(() => {
      if (Number(amount) < MIN_SOL_BUY_AMOUNT) {
        toast.info(`Minimum buy amount is ${MIN_SOL_BUY_AMOUNT} SOL`)
        return null
      }

      let noBalances = true
      let insufficientBalance = true

      const valid: string[] = []
      const invalid: { address: string; error: string }[] = []

      for (const wallet of activeWallets) {
        const walletBalance = walletBalances?.[wallet]

        console.log("wallet", wallet)
        console.log("walletBalance", walletBalance)
        console.log("walletBalances", walletBalances)

        if (!walletBalance) {
          throw new Error("wallet not found")
        }

        const inToken = walletBalance[SOL_ADDRESS]

        if (!inToken || !Number(inToken.balance)) {
          invalid.push({ address: wallet, error: `No SOL in wallet` })
          continue
        }

        noBalances = false

        if (Number(inToken.balance) < Number(amount)) {
          invalid.push({ address: wallet, error: "Insufficient Balance" })
          continue
        }

        insufficientBalance = false

        valid.push(wallet)
      }

      if (noBalances) {
        toast.info(`No SOL Balance in the selected wallets`)
      } else if (insufficientBalance) {
        toast.info(`Insufficient SOL Balance in the selected wallets`)
      }

      if (valid.length <= 0) {
        validArgs.current = null
        invalidWallets.current = []
        return null
      }

      const args = {
        amountWithDecimals: BigInt(Math.floor(Number(amount) * 10 ** 9)),
        from_token: WSOL_ADDRESS,
        to_token: token.address,
        preset: presets[activePreset].buy,
      }

      const validatedArgs = valid.map((wallet) => ({
        ...args,
        wallet_address: wallet,
        useWSol: null,
      }))

      invalidWallets.current = invalid
      validArgs.current = validatedArgs
    }, [amount, token, presets, activePreset, activeWallets, walletBalances])

    const onSubmit = async (e: React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
      e.stopPropagation()
      e.preventDefault()

      validateSwap()
      console.log("validArgs", validArgs.current)
      if (!validArgs.current) return

      const { valid, invalid } = validateWallets({
        swapArgs: validArgs.current,
        walletBalances: walletBalances ?? {},
        amount,
        inDecimals: 9,
        outDecimals: token.decimals,
        currentPreset: presets[activePreset].buy,
        isBuy: true,
      })

      const allInvalidWallets = [...invalidWallets.current, ...invalid]

      if (allInvalidWallets.length) {
        txSendFailedToaster(allInvalidWallets)
      }

      if (!valid.length) return

      try {
        const result = await batchSwapMutation.mutateAsync(valid)

        result
          .filter((entry) => entry.hash !== null)
          .forEach((entry) =>
            sendTx({
              hash: entry.hash ?? "",
              type: "buy",
              inToken: { address: WSOL_ADDRESS, decimals: 9, symbol: "SOL" },
              outToken: { decimals: token.decimals ?? 0, symbol: token.symbol },
              wallet_address: entry.wallet_address,
            })
          )
      } catch (error) {
        console.log("Error: batch swap", error)
      }
    }

    if (isMigrating) {
      return null // Temp
    }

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
