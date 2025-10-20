import { useCallback, useMemo, useState } from "react"

import useSendTransactions from "../_hooks/useSendTransactions"
import { useSolPrice } from "@shotgun/hooks"

import { OrderType } from "@shotgun/types/execution"
import { useAccountStore, useSettingsStore } from "@shotgun/zustand"
import { InstantTradingAmounts } from "@shotgun/zustand/useSettingsStore"

import { solanaApiBaseUrl } from "~/constants"
import useSpotTradingStore from "../useSpotTradingStore"
import { parseInputValue } from "./BuySellWidget/utils"
import useValidateTradeAmount from "./useValidateTradeAmount"
import { useWalletBalancesStore } from "./useWalletBalancesStore"

export const useInstantTradingButtons = () => {
  const [isEditing, setIsEditing] = useState(false)
  const [editingBuyValues, setEditingBuyValues] = useState<string[]>([])
  const [editingSellValues, setEditingSellValues] = useState<string[]>([])
  const [editingBuyIndex, setEditingBuyIndex] = useState<number | null>(null)
  const [editingSellIndex, setEditingSellIndex] = useState<number | null>(null)

  const tokenInfo = useSpotTradingStore((s) => s.tokenInfo)
  const activeWallets = useAccountStore((s) => s.activeWallets)
  const realtimeTokenInfo = useSpotTradingStore((s) => s.realTimeTokenInfo)
  const walletBalances = useWalletBalancesStore((s) => s.balances)
  const tradeMode = useSettingsStore((s) => s.tradeMode)
  const instantTradingAmounts = useSettingsStore((s) => s.instantTrading)
  const { updateInstantTradingAmounts, setTradeMode } = useSettingsStore((s) => s.actions)

  const solPrice = useSolPrice(solanaApiBaseUrl)
  const sendSwapTransactions = useSendTransactions()
  const validateTradeAmount = useValidateTradeAmount()

  const aggregatedInTokenBalance = useMemo(() => {
    if (!tokenInfo?.metadata.decimals) return 0

    const value = Object.entries(walletBalances)
      .filter(([wallet]) => activeWallets.includes(wallet))
      .reduce((acc, [_, entry]) => acc + Number(entry[tokenInfo.metadata.address]?.balance ?? 0), 0)

    return value.toFixed(tokenInfo.metadata.decimals)
  }, [tokenInfo, walletBalances, activeWallets])

  const handleEditStart = useCallback(
    (limit?: number) => {
      setIsEditing(true)
      setEditingBuyValues(
        limit ? instantTradingAmounts.buyAmounts.slice(0, limit) : instantTradingAmounts.buyAmounts
      )
      setEditingSellValues(
        tradeMode === "fixed"
          ? limit
            ? instantTradingAmounts.sellAmounts.slice(0, limit)
            : instantTradingAmounts.sellAmounts
          : limit
            ? instantTradingAmounts.sellPercentages.slice(0, limit)
            : instantTradingAmounts.sellPercentages
      )
    },
    [instantTradingAmounts, tradeMode]
  )

  const handleEditCancel = useCallback(() => {
    setIsEditing(false)
    setEditingBuyValues([])
    setEditingSellValues([])
    setEditingBuyIndex(null)
    setEditingSellIndex(null)
  }, [])

  const handleEditSave = useCallback(
    (limit?: number) => {
      const newAmounts: InstantTradingAmounts = {
        buyAmounts: limit
          ? [...editingBuyValues, ...instantTradingAmounts.buyAmounts.slice(limit)]
          : editingBuyValues,
        sellAmounts:
          tradeMode === "fixed"
            ? limit
              ? [...editingSellValues, ...instantTradingAmounts.sellAmounts.slice(limit)]
              : editingSellValues
            : instantTradingAmounts.sellAmounts,
        sellPercentages:
          tradeMode === "percent"
            ? limit
              ? [...editingSellValues, ...instantTradingAmounts.sellPercentages.slice(limit)]
              : editingSellValues
            : instantTradingAmounts.sellPercentages,
      }

      updateInstantTradingAmounts(newAmounts)
      handleEditCancel()
    },
    [
      editingBuyValues,
      editingSellValues,
      tradeMode,
      handleEditCancel,
      instantTradingAmounts,
      updateInstantTradingAmounts,
    ]
  )

  const handleBuyValueChange = useCallback((index: number, value: string) => {
    setEditingBuyValues((prev) => {
      const newValues = [...prev]
      newValues[index] = parseInputValue(value)
      return newValues
    })
  }, [])

  const handleSellValueChange = useCallback(
    (index: number, value: string) => {
      setEditingSellValues((prev) => {
        const newValues = [...prev]
        newValues[index] =
          tradeMode === "percent"
            ? parseInputValue(Math.min(Number(value), 100).toString(), 2)
            : parseInputValue(value)
        return newValues
      })
    },
    [tradeMode]
  )

  const handleInputBlur = useCallback(() => {
    setEditingBuyIndex(null)
    setEditingSellIndex(null)
  }, [])

  const switchTradeMode = useCallback(
    (limit?: number) => {
      const newMode = tradeMode === "fixed" ? "percent" : "fixed"
      setTradeMode(newMode)

      setEditingSellValues(
        newMode === "fixed"
          ? limit
            ? instantTradingAmounts.sellAmounts.slice(0, limit)
            : instantTradingAmounts.sellAmounts
          : limit
            ? instantTradingAmounts.sellPercentages.slice(0, limit)
            : instantTradingAmounts.sellPercentages
      )
    },
    [
      setTradeMode,
      tradeMode,
      instantTradingAmounts.sellAmounts,
      instantTradingAmounts.sellPercentages,
    ]
  )

  const onSwap = useCallback(
    async (value: string, tradeType: OrderType, tradeMode: "fixed" | "percent") => {
      const isBuy = tradeType === OrderType.BUY

      const tokenData = tokenInfo
        ? {
            address: tokenInfo.metadata.address,
            symbol: tokenInfo.metadata.symbol ?? "",
            image: tokenInfo.metadata.image ?? "",
            decimals: tokenInfo.metadata.decimals,
            price: tokenInfo.pool.price,
          }
        : undefined

      const res = validateTradeAmount({
        value,
        tradeType,
        tradeMode,
        inTokenInfo: isBuy ? undefined : tokenData,
        outTokenInfo: isBuy ? tokenData : undefined,
        wallets: activeWallets,
      })

      if (!res.success) return

      let txSolAmount = Number(value)

      if (!isBuy && tradeMode === "percent") {
        const pct = Number(value) / 100

        const aggregatedInSol =
          (Number(aggregatedInTokenBalance) * (realtimeTokenInfo?.pool.price ?? 0)) /
          (solPrice.data?.price ?? 0)

        txSolAmount = pct * aggregatedInSol
      }

      await sendSwapTransactions({
        validArgs: res.validArgs,
        invalidWallets: res.invalidWallets,
        orderType: tradeType,
        txSolAmount: txSolAmount,
        inTokenInfo: isBuy ? undefined : tokenData,
        outTokenInfo: isBuy ? tokenData : undefined,
      })
    },
    [
      activeWallets,
      aggregatedInTokenBalance,
      realtimeTokenInfo?.pool.price,
      sendSwapTransactions,
      solPrice.data?.price,
      tokenInfo,
      validateTradeAmount,
    ]
  )

  return {
    // State
    isEditing,
    editingBuyValues,
    editingSellValues,
    editingBuyIndex,
    editingSellIndex,
    tradeMode,
    instantTradingAmounts,
    aggregatedInTokenBalance,
    solPrice,

    // Setters
    setEditingBuyIndex,
    setEditingSellIndex,

    // Handlers
    handleEditStart,
    handleEditCancel,
    handleEditSave,
    handleBuyValueChange,
    handleSellValueChange,
    handleInputBlur,
    switchTradeMode,
    onSwap,
  }
}
