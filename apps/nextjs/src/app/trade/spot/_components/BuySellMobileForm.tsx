import React, { useCallback, useMemo, useRef, useState } from "react"
import Image from "next/image"
import { useMutation } from "@tanstack/react-query"
import { Check, Edit, X } from "lucide-react"
import { toast } from "sonner"

import { useSimulateSwapMutation } from "@shotgun/hooks/swap"
import { executeSwap, SwapArgs } from "~/app/swap/_hooks/swapExecution"

import { txSendFailedToaster } from "~/app/swap/_components/SwapToaster"
import { Button, Separator } from "~/components/ui"
import { Drawer, DrawerContent, DrawerTitle, DrawerTrigger } from "~/components/ui/Drawer"

import { SOL_ADDRESS, WSOL_ADDRESS } from "@shotgun/types/solana"
import { cn } from "@shotgun/utils"
import { useAccountStore, useSettingsStore } from "@shotgun/zustand"

import { executionApiBaseUrl } from "~/constants"
import useTxClient from "~/context/TransactionsClientProvider"
import useSpotTradingStore from "../useSpotTradingStore"
import PresetSettings from "./BuySellWidget/PresetSettings"
import { validateWallets } from "./BuySellWidget/transactions"
import ClickableInput from "./ClickableInput"
import CurrentPresetListing from "./CurrentPresetListing"
import useWalletDataClient from "./useWalletData"

export const MIN_SOL_BUY_AMOUNT = 100000 / 10e9

const SOL_BUY_AMOUNTS = ["0.001", "0.5", "1", "10"]
const SELL_PERCENTAGES = ["10", "25", "50", "100"]

export const useBatchSwapMutation = () => {
  const authToken = useAccountStore((s) => s.authToken)

  return useMutation<{ hash: string | null; wallet_address: string }[], Error, SwapArgs[]>({
    mutationFn: async (args) => {
      const promises = args.map((arg) =>
        executeSwap(arg, {
          baseUrl: executionApiBaseUrl,
          authToken: authToken ?? "",
          antiMEV: arg.preset.antiMEV,
          bribe: arg.preset.bribe,
          slippage: arg.preset.slippage,
          prioFee: arg.preset.prioFee,
          autoFee: arg.preset.autoFee,
          maxFee: arg.preset.maxFee,
        })
      )

      return Promise.all(promises)
    },
  })
}

const BuySellFormMobile = ({ tradeType }: { tradeType: "buy" | "sell" }) => {
  const [isEditing, setIsEditing] = useState(false)
  const [customBuyAmounts, setCustomBuyAmounts] = useState(SOL_BUY_AMOUNTS)
  const [customSellPercentages, setCustomSellPercentages] = useState(SELL_PERCENTAGES)
  const [editingValues, setEditingValues] = useState<string[]>([])
  const [editingIndex, setEditingIndex] = useState<number | null>(null)

  const tokenInfo = useSpotTradingStore((s) => s.tokenInfo)
  const primaryWallet = useAccountStore((s) => s.primaryWallet)
  const activeWallets = useAccountStore((s) => s.activeWallets)
  const presets = useSettingsStore((s) => s.trading.presets)
  const activePreset = useSettingsStore((s) => s.trading.selectedPreset)

  const validArgs = useRef<SwapArgs[] | null>(null)
  const invalidWallets = useRef<{ address: string; error: string }[]>([])

  const currentPreset = useMemo(
    () => presets[activePreset][tradeType],
    [presets, activePreset, tradeType]
  )

  const batchSwapMutation = useBatchSwapMutation()
  const { mutateAsync: simulateSwapMutation } = useSimulateSwapMutation(executionApiBaseUrl)

  const { sendTx } = useTxClient()

  const { walletBalances } = useWalletDataClient()

  //   const isMigrating = useMemo(() => {
  //     if (!tokenInfo) return false

  //     return (
  //       tokenInfo.metadata.curve_status === CurveStatus.GRADUATING &&
  //       tokenInfo.pool.curve_percent === 100
  //     )
  //   }, [tokenInfo])

  const aggregatedInTokenBalance = useMemo(() => {
    if (!tokenInfo) return 0

    let value = 0

    Object.entries(walletBalances ?? {})
      .filter(([wallet]) => activeWallets.includes(wallet))
      .forEach(([_, entry]) => {
        const walletBalance = Number(entry[tokenInfo.metadata.address]?.balance ?? 0)

        value += walletBalance
      })

    return value.toFixed(tokenInfo.metadata.decimals ?? 0)
  }, [tokenInfo, walletBalances, activeWallets])

  const validateSellAmount = useCallback(
    (amount?: string, percentage?: string) => {
      if (tradeType === "buy") return

      if (!tokenInfo) {
        toast.error("Token not found")
        return null
      }

      if (!Number(amount)) {
        toast.error("Enter an amount")
        return null
      }

      invalidWallets.current = []

      let noBalances = true

      const invalid: { address: string; error: string }[] = []
      const valid: { wallet: string; amount: number }[] = []

      if (percentage) {
        for (const wallet of activeWallets) {
          const walletBalance = walletBalances?.[wallet]

          if (!walletBalance) throw new Error("wallet not found")

          const inTokenBalance = walletBalance[tokenInfo.metadata.address]

          if (!inTokenBalance || !Number(inTokenBalance.balance)) {
            invalid.push({ address: wallet, error: `No ${tokenInfo.metadata.symbol} in wallet` })

            continue
          }

          noBalances = false

          valid.push({ wallet, amount: Number(inTokenBalance.balance) })
        }

        const tokenSymbol = tokenInfo.metadata.symbol

        toast.error(noBalances ? `No ${tokenSymbol} Balance` : "")

        if (valid.length <= 0) {
          validArgs.current = null
          invalidWallets.current = []
          return null
        }

        const tokenDecimals = tokenInfo.metadata.decimals ?? 0

        if (!tokenDecimals) {
          toast.error("No token decimals found for this token")
          return
        }

        // TODO : improve this
        const validatedArgs = valid.map(({ wallet, amount }) => {
          const percentageAmount = (Number(percentage) / 100) * amount

          return {
            amountWithDecimals: BigInt(Math.floor(percentageAmount * 10 ** tokenDecimals)),
            from_token: tokenInfo.metadata.address,
            to_token: WSOL_ADDRESS,
            preset: currentPreset,
            wallet_address: wallet,
            useWSol: null,
          }
        })

        console.log("validatedArgs", validatedArgs)
        invalidWallets.current = invalid
        validArgs.current = validatedArgs
      } else {
        for (const wallet of activeWallets) {
          const walletBalance = walletBalances?.[wallet]

          if (!walletBalance) throw new Error("wallet not found")

          const inTokenBalance = walletBalance[tokenInfo.metadata.address]

          if (!inTokenBalance || !Number(inTokenBalance.balance)) {
            invalid.push({
              address: wallet,
              error: `No ${tokenInfo.metadata.symbol} in wallet`,
            })
            continue
          }

          noBalances = false

          valid.push({ wallet, amount: Number(inTokenBalance.balance) })
        }

        const tokenSymbol = tokenInfo.metadata.symbol

        toast.error(noBalances ? `No ${tokenSymbol} Balance` : "")

        if (valid.length <= 0) {
          validArgs.current = null
          invalidWallets.current = []
          return null
        }

        const tokenDecimals = tokenInfo.metadata.decimals ?? 0

        if (!tokenDecimals) {
          toast.error("No token decimals found for this token")
          return
        }

        let validWalletsSellAmountMap: { wallet: string; amount: number; sellAmount: number }[] = []

        // Recursive function to split sell amount between wallets
        const splitSellAmount = (
          wallets: { wallet: string; amount: number }[],
          remainingAmount: number
        ): { wallet: string; amount: number; sellAmount: number }[] => {
          console.log("wallets", wallets)
          console.log("remainingAmount", remainingAmount)
          if (wallets.length === 0 || remainingAmount <= 0) {
            return []
          }

          // Try to split equally among all wallets
          const equalSplit = remainingAmount / wallets.length
          const allWalletsHaveEnoughBalance = wallets.every(({ amount }) => amount >= equalSplit)

          if (allWalletsHaveEnoughBalance) {
            return wallets.map(({ wallet, amount }) => ({ wallet, amount, sellAmount: equalSplit }))
          }

          // Find wallet with lowest balance
          const lowestBalanceWallet = wallets.reduce((min, { amount }) =>
            amount < min.amount ? { wallet: min.wallet, amount } : min
          )

          const cappedResult = [{ ...lowestBalanceWallet, sellAmount: lowestBalanceWallet.amount }]

          // Recursively split the remaining amount
          const remainingResults = splitSellAmount(
            wallets.filter((w) => w.wallet !== lowestBalanceWallet.wallet),
            remainingAmount - lowestBalanceWallet.amount
          )

          return [...cappedResult, ...remainingResults]
        }

        validWalletsSellAmountMap = splitSellAmount(valid, Number(amount))

        console.log("validWalletsSellAmountMap", validWalletsSellAmountMap)
        const validatedArgs = validWalletsSellAmountMap.map(({ wallet, sellAmount }) => ({
          amountWithDecimals: BigInt(Math.floor(sellAmount * 10 ** tokenDecimals)),
          from_token: tokenInfo.metadata.address,
          to_token: WSOL_ADDRESS,
          preset: currentPreset,
          wallet_address: wallet,
          useWSol: null,
        }))

        invalidWallets.current = invalid
        validArgs.current = validatedArgs
      }
    },
    [activeWallets, currentPreset, tokenInfo, tradeType, walletBalances]
  )

  const validateBuyAmount = useCallback(
    (amount: string) => {
      if (tradeType === "sell") return

      if (!tokenInfo) {
        toast.error("Token not found")
        return null
      }

      if (!Number(amount)) {
        toast.error("Enter an amount")
        return null
      }

      if (Number(amount) < MIN_SOL_BUY_AMOUNT) {
        toast.info(`Minimum buy amount is ${MIN_SOL_BUY_AMOUNT} SOL`)
        return null
      }

      invalidWallets.current = []

      let noBalances = true
      let insufficientBalance = true

      const valid: string[] = []
      const invalid: { address: string; error: string }[] = []

      for (const wallet of activeWallets) {
        const walletBalance = walletBalances?.[wallet]
        if (!walletBalance) {
          console.log("wallet not found", wallet)

          console.log("walletBalances", walletBalances)
          console.log("walletBalance", walletBalance)
          throw new Error("wallet not found")
        }

        const inTokenBalance = walletBalance[SOL_ADDRESS]

        if (!inTokenBalance || !Number(inTokenBalance.balance)) {
          invalid.push({
            address: wallet,
            error: `No SOL in wallet`,
          })
          continue
        }

        noBalances = false

        if (Number(inTokenBalance.balance) < Number(amount)) {
          console.log("insufficient balance", wallet)
          invalid.push({ address: wallet, error: "Insufficient Balance" })
          continue
        }

        insufficientBalance = false

        valid.push(wallet)
      }

      toast.error(
        noBalances ? `No SOL Balance` : insufficientBalance ? `Insufficient SOL Balance` : ""
      )

      if (valid.length <= 0) {
        validArgs.current = null
        invalidWallets.current = []
        return null
      }

      const validatedArgs = valid.map((wallet) => ({
        amountWithDecimals: BigInt(Math.floor(Number(amount) * 10 ** 9)),
        from_token: WSOL_ADDRESS,
        to_token: tokenInfo.metadata.address,
        preset: currentPreset,
        wallet_address: wallet,
        useWSol: null,
      }))

      invalidWallets.current = invalid
      validArgs.current = validatedArgs
    },
    [activeWallets, currentPreset, tokenInfo, tradeType, walletBalances]
  )

  const onSwap = useCallback(
    async (amount?: string, percentage?: string) => {
      let swapAmount = amount

      const buy = tradeType === "buy"

      if (!tokenInfo) {
        toast.error("Token not found")
        return
      }

      const tokenDecimals = tokenInfo.metadata.decimals

      if (!tokenDecimals) {
        toast.error("No token decimals found for this token")
        return
      }

      if (Number(amount) === 0) {
        toast.error("Enter an amount")
        return
      }

      const restArgs = buy
        ? {
            from_token: WSOL_ADDRESS,
            to_token: tokenInfo.metadata.address,
            amountWithDecimals: BigInt(Math.floor(Number(amount) * 10 ** 9)),
          }
        : {
            from_token: tokenInfo.metadata.address,
            to_token: WSOL_ADDRESS,
            amountWithDecimals: BigInt(Math.floor(Number(amount) * 10 ** tokenDecimals)),
          }

      try {
        const res = await simulateSwapMutation({
          wallet_address: primaryWallet ?? "",
          slippage: Number(currentPreset.slippage),
          ...restArgs,
        })

        if ("error" in res) {
          if (
            res.error_type === "LOW_SOL_AMOUNT_FOR_SWAP" ||
            res.error_type === "LowSolAmountForSwapException"
          ) {
            toast.error("Low SOL amount for swap")
            return
          }
          toast.error("Route not available")
          return
        }

        const decimals = buy ? tokenDecimals : 9
        const newAmount = res.amount_out / 10 ** decimals

        swapAmount = newAmount.toString()
      } catch (error) {
        console.log("Error:", error)
      }

      if (tradeType === "buy") {
        validateBuyAmount(swapAmount ?? "")
      } else {
        validateSellAmount(swapAmount ?? "", percentage ?? "")
      }

      if (!validArgs.current) {
        console.log("no valid args", validArgs.current)
        return
      }

      const { valid, invalid } = validateWallets({
        swapArgs: validArgs.current,
        walletBalances: walletBalances ?? {},
        amount: swapAmount ?? "",
        inDecimals: buy ? 9 : tokenDecimals,
        outDecimals: buy ? tokenDecimals : 9,
        currentPreset,
        isBuy: tradeType === "buy",
      })

      const allInvalidWallets = [...invalidWallets.current, ...invalid]

      if (allInvalidWallets.length) {
        txSendFailedToaster(allInvalidWallets)
      }

      if (!valid.length) return

      try {
        const res = await batchSwapMutation.mutateAsync(valid)

        for (const entry of res) {
          if (entry.hash === null) continue

          sendTx({
            type: tradeType,
            hash: entry.hash,
            wallet_address: entry.wallet_address,
            inToken: {
              address: buy ? WSOL_ADDRESS : tokenInfo.metadata.address,
              decimals: buy ? 9 : tokenDecimals,
              symbol: buy ? "SOL" : (tokenInfo.metadata.symbol ?? tokenInfo.metadata.address),
            },
            outToken: {
              decimals: buy ? tokenDecimals : 9,
              symbol: buy ? (tokenInfo.metadata.symbol ?? tokenInfo.metadata.address) : "SOL",
            },
          })
        }
      } catch (error) {
        console.log("Error: batch swap", error)
      }
    },
    [
      tradeType,
      tokenInfo,
      currentPreset,
      simulateSwapMutation,
      primaryWallet,
      validateBuyAmount,
      validateSellAmount,
      validArgs,
      walletBalances,
      batchSwapMutation,
      sendTx,
    ]
  )

  const handleEditStart = useCallback(() => {
    setIsEditing(true)
    setEditingValues(tradeType === "buy" ? customBuyAmounts : customSellPercentages)
  }, [tradeType, customBuyAmounts, customSellPercentages])

  const handleEditCancel = useCallback(() => {
    setIsEditing(false)
    setEditingValues([])
    setEditingIndex(null)
  }, [])

  const handleEditSave = useCallback(() => {
    if (tradeType === "buy") {
      setCustomBuyAmounts(editingValues)
    } else {
      setCustomSellPercentages(editingValues)
    }
    setIsEditing(false)
    setEditingValues([])
    setEditingIndex(null)
  }, [tradeType, editingValues])

  const handleValueChange = useCallback((index: number, value: string) => {
    setEditingValues((prev) => {
      const newValues = [...prev]
      newValues[index] = value
      return newValues
    })
  }, [])

  const handleInputBlur = useCallback(() => {
    setEditingIndex(null)
  }, [])

  return (
    <div className="flex flex-col items-center gap-2 p-2">
      <div className="flex w-full items-center gap-1.5">
        <div className={cn("grid w-full grid-cols-4 gap-1.5")}>
          {tradeType === "buy"
            ? (isEditing ? editingValues : customBuyAmounts).map((amountValue, index) => (
                <div key={index} className="relative">
                  <ClickableInput
                    onInputClick={async () => {
                      if (!isEditing) {
                        await onSwap(amountValue)
                      } else {
                        setEditingIndex(index)
                      }
                    }}
                    editMode={isEditing && editingIndex === index}
                    type="number"
                    value={amountValue}
                    onChange={(e) => handleValueChange(index, e.target.value)}
                    onBlur={handleInputBlur}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        handleInputBlur()
                      }
                    }}
                    prefix={
                      <Image
                        src="/Solana.svg"
                        alt=""
                        width={12}
                        height={12}
                        className="size-3 shrink-0 rounded-full border"
                      />
                    }
                    className={cn(
                      "h-10 text-center text-xs",
                      !isEditing && "border-positive hover:bg-positive/10"
                    )}
                    autoFocus={isEditing && editingIndex === index}
                  />
                </div>
              ))
            : (isEditing ? editingValues : customSellPercentages).map((percentageValue, index) => (
                <div key={index} className="relative">
                  <ClickableInput
                    onInputClick={async () => {
                      if (!isEditing) {
                        const calculatedAmount =
                          (Number(percentageValue) / 100) * Number(aggregatedInTokenBalance)
                        await onSwap(calculatedAmount.toString())
                      } else {
                        setEditingIndex(index)
                      }
                    }}
                    editMode={isEditing && editingIndex === index}
                    type="number"
                    value={percentageValue}
                    onChange={(e) => handleValueChange(index, e.target.value)}
                    onBlur={handleInputBlur}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        handleInputBlur()
                      }
                    }}
                    suffix="%"
                    className={cn(
                      "h-10 text-center text-xs",
                      !isEditing && "border-destructive hover:bg-destructive/10"
                    )}
                    autoFocus={isEditing && editingIndex === index}
                  />
                </div>
              ))}
        </div>

        {isEditing ? (
          <div className="flex gap-1">
            <Button variant="outline" size="icon" onClick={handleEditSave}>
              <Check className="size-4" />
            </Button>
            <Button variant="outline" size="icon" onClick={handleEditCancel}>
              <X className="size-4" />
            </Button>
          </div>
        ) : (
          <Button variant="outline" size="icon" onClick={handleEditStart}>
            <Edit className="size-4" />
          </Button>
        )}
      </div>

      <Drawer>
        <DrawerTrigger className="flex items-center gap-1">
          <p className="text-primary">{activePreset}</p>
          <Separator orientation="vertical" className="h-3" />
          <CurrentPresetListing currentPreset={currentPreset} />
        </DrawerTrigger>
        <DrawerContent className="h-[calc(100dvh-50%)]">
          <DrawerTitle className="p-4">Preset Settings</DrawerTitle>
          <PresetSettings tradeType={tradeType} />
        </DrawerContent>
      </Drawer>
    </div>
  )
}

export default BuySellFormMobile
