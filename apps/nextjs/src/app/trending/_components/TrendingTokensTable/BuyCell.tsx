import React, { useCallback, useRef } from "react"
import { Zap } from "lucide-react"
import { toast } from "sonner"

import { SwapArgs } from "~/app/swap/_hooks/swapExecution"
import { useGetBatchSolanaWalletTokenBalancesQuery } from "node_modules/@shotgun/hooks/src/pulsar/useGetSolanaWalletTokenBalancesQuery"

import { EXECUTION_SOL_ADDRESS, PULSAR_SOL_ADDRESS } from "~/app/swap/_components/Swap"
import { txSendFailedToaster } from "~/app/swap/_components/SwapToaster"
import { useBatchSwapMutation } from "~/app/trade/spot/_components/BuySellWidget/BuySellForm"
import { Button } from "~/components/ui"

import { CurveStatus } from "@shotgun/types/trending"
import { formatAmount } from "@shotgun/utils/format"
import { useAccountStore, useSettingsStore } from "@shotgun/zustand"
import { TPageKey } from "@shotgun/zustand/useSettingsStore"

import { env } from "~/env"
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
}

const BuyCell = React.memo(({ isMigrating = false, token, trenchType, pageKey }: Props) => {
  const presets = useSettingsStore((s) => s.trading.presets)
  const activeWallets = useAccountStore((s) => s.activeWallets)
  const selectedPreset = useSettingsStore((s) => s.trading.selectedPreset)
  const trenchPresets = useSettingsStore((s) => s.trading.trenchPreset)
  const validArgs = useRef<SwapArgs[] | null>(null)
  const invalidWallets = useRef<{ address: string; error: string }[]>([])
  const activePreset = trenchType ? trenchPresets[trenchType] : selectedPreset
  const amount = useSettingsStore((s) => s.trading.amount[pageKey])

  const { sendTx } = useTxClient()

  const batchSwapMutation = useBatchSwapMutation()
  // const simulateSwapMutation = useSimulateSwapMutation(executionApiBaseUrl)
  const { data: walletBalances } = useGetBatchSolanaWalletTokenBalancesQuery(
    env.NEXT_PUBLIC_PULSAR_API_URL,
    {
      addresses: activeWallets,
      authToken: env.NEXT_PUBLIC_DEV_ENV ? env.NEXT_PUBLIC_PULSAR_AUTH_TOKEN! : null,
    }
  )

  const validateSwap = useCallback(() => {
    if (Number(amount) < 0.00001) {
      toast.info("Minimum buy amount is 0.00001 SOL")
      return null
    }

    let noBalances = true
    let insufficientBalance = true

    const valid: string[] = []
    const invalid: { address: string; error: string }[] = []

    for (const wallet of activeWallets) {
      const walletBalance = walletBalances[wallet]

      console.log("wallet", wallet)
      console.log("walletBalance", walletBalance)
      console.log("walletBalances", walletBalances)

      if (!walletBalance) {
        throw new Error("wallet not found")
      }

      const inToken = walletBalance[PULSAR_SOL_ADDRESS]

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
      amountWithDecimals: Number(amount) * 10 ** 9,
      from_token: EXECUTION_SOL_ADDRESS,
      to_token: token.address,
      preset: presets[activePreset].buy,
    }

    const validatedArgs = valid.map((wallet) => ({ wallet_address: wallet, ...args }))

    invalidWallets.current = invalid
    validArgs.current = validatedArgs
  }, [amount, token, presets, activePreset, activeWallets, walletBalances])

  const onSubmit = async (e: React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
    e.stopPropagation()
    e.preventDefault()

    validateSwap()

    if (invalidWallets.current.length > 0) {
      txSendFailedToaster(invalidWallets.current)
    }

    if (!validArgs.current) return

    try {
      const tokenDecimals = token.decimals

      if (!tokenDecimals) {
        toast.error("No token decimals found for this token")
        return
      }

      // const simulateResult = await simulateSwapMutation.mutateAsync({
      //   wallet_address: validArgs.current[0].wallet_address,
      //   from_token: validArgs.current[0].from_token,
      //   to_token: validArgs.current[0].to_token,
      //   amountWithDecimals: validArgs.current[0].amountWithDecimals,
      //   slippage: 0.01,
      // })

      // console.log("simulateResult", simulateResult)

      // return

      const result = await batchSwapMutation.mutateAsync(validArgs.current)

      result
        .filter((hash) => hash !== null)
        .forEach((hash) =>
          sendTx({
            hash,
            inToken: { decimals: 9, symbol: "SOL" },
            outToken: { decimals: tokenDecimals, symbol: token.symbol },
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
      onMouseUp={(e) => {
        e.stopPropagation()
        e.preventDefault()
      }}
      onClick={onSubmit}
      variant={"execution"}
      disabled={isMigrating}
      className="text-primary hover:bg-primary hover:text-background group flex w-fit items-center gap-0 transition-colors"
    >
      <Zap className="fill-primary stroke-primary group-hover:fill-background group-hover:stroke-background size-3 shrink-0 opacity-60 transition-colors" />

      {/* TODO */}
      <div className="bg-primary group-hover:bg-background mr-1 ml-2.5 h-[14px] w-[14px] transition-all [-webkit-mask:url('/Sol-green.svg')_no-repeat_center/contain] [mask:url('/Sol-green.svg')_no-repeat_center/contain]" />

      <p className="text-base font-medium">
        {formatAmount(amount, { abbreviate: true, precision: 2 })}
      </p>
    </Button>
  )
})

BuyCell.displayName = "BuyCell"

export default BuyCell
