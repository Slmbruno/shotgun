import React, { useCallback, useMemo, useState } from "react"
import Image from "next/image"
import { Check, Edit, X } from "lucide-react"

import useSendTransactions from "../_hooks/useSendTransactions"
import { useSolPrice } from "@shotgun/hooks"

import { Button, Separator } from "~/components/ui"
import { Drawer, DrawerContent, DrawerTitle, DrawerTrigger } from "~/components/ui/Drawer"

import { OrderType } from "@shotgun/types/execution"
import { cn } from "@shotgun/utils"
import { useAccountStore, useSettingsStore } from "@shotgun/zustand"
import { InstantTradingAmounts } from "@shotgun/zustand/useSettingsStore"

import { solanaApiBaseUrl } from "~/constants"
import useSpotTradingStore from "../useSpotTradingStore"
import PresetSettings from "./BuySellWidget/PresetSettings"
import { parseInputValue } from "./BuySellWidget/utils"
import ClickableInput from "./ClickableInput"
import CurrentPresetListing from "./CurrentPresetListing"
import useValidateTradeAmount from "./useValidateTradeAmount"
import { useWalletBalancesStore } from "./useWalletBalancesStore"

export const MIN_SOL_BUY_AMOUNT = 100000 / 10e9

const BuySellFormMobile = ({ tradeType }: { tradeType: OrderType }) => {
  const [isEditing, setIsEditing] = useState(false)
  const [editingBuyValues, setEditingBuyValues] = useState<string[]>([])
  const [editingSellValues, setEditingSellValues] = useState<string[]>([])
  const [editingBuyIndex, setEditingBuyIndex] = useState<number | null>(null)
  const [editingSellIndex, setEditingSellIndex] = useState<number | null>(null)

  const tokenInfo = useSpotTradingStore((s) => s.tokenInfo)
  const activeWallets = useAccountStore((s) => s.activeWallets)
  const presets = useSettingsStore((s) => s.trading.presets)
  const activePreset = useSettingsStore((s) => s.trading.selectedPreset)
  const walletBalances = useWalletBalancesStore((s) => s.balances)

  const tradeMode = useSettingsStore((s) => s.tradeMode)
  const instantTradingAmounts = useSettingsStore((s) => s.instantTrading)
  const { updateInstantTradingAmounts, setTradeMode } = useSettingsStore((s) => s.actions)

  const currentPreset = useMemo(
    () => presets[activePreset][tradeType],
    [presets, activePreset, tradeType]
  )

  const solPrice = useSolPrice(solanaApiBaseUrl)
  const sendSwapTransactions = useSendTransactions()
  const aggregatedInTokenBalance = useMemo(() => {
    if (!tokenInfo) return 0

    const value = Object.entries(walletBalances)
      .filter(([wallet]) => activeWallets.includes(wallet))
      .reduce((acc, [_, entry]) => acc + Number(entry[tokenInfo.metadata.address]?.balance ?? 0), 0)

    return value.toFixed(tokenInfo.metadata.decimals ?? 0)
  }, [tokenInfo, walletBalances, activeWallets])

  const validateTradeAmount = useValidateTradeAmount()
  const onSwap = useCallback(
    async (amount: string) => {
      const isBuy = tradeType === OrderType.BUY

      const tokenData = tokenInfo
        ? {
            address: tokenInfo.metadata.address,
            symbol: tokenInfo.metadata.symbol ?? "",
            decimals: tokenInfo.metadata.decimals,
            price: tokenInfo.pool.price,
            image: tokenInfo.metadata.image ?? "",
          }
        : undefined

      const res = validateTradeAmount({
        value: amount,
        tradeType,
        tradeMode: isBuy ? "fixed" : tradeMode,
        inTokenInfo: isBuy ? undefined : tokenData,
        outTokenInfo: isBuy ? tokenData : undefined,
        wallets: activeWallets,
      })

      if (!res.success) return

      if (!tokenInfo) return

      let txSolAmount = Number(amount)

      if (!isBuy && tradeMode === "percent") {
        const pct = Number(amount) / 100

        const aggregatedInSol =
          (Number(aggregatedInTokenBalance) * tokenInfo.pool.price) / (solPrice.data?.price ?? 1)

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
      sendSwapTransactions,
      tokenInfo,
      tradeType,
      validateTradeAmount,
      tradeMode,
      aggregatedInTokenBalance,
      activeWallets,
      solPrice.data?.price,
    ]
  )

  const handleEditStart = useCallback(() => {
    setIsEditing(true)
    setEditingBuyValues(instantTradingAmounts.buyAmounts.slice(0, 4))
    setEditingSellValues(
      tradeMode === "fixed"
        ? instantTradingAmounts.sellAmounts.slice(0, 4)
        : instantTradingAmounts.sellPercentages.slice(0, 4)
    )
  }, [instantTradingAmounts, tradeMode])

  const handleEditCancel = useCallback(() => {
    setIsEditing(false)
    setEditingBuyValues([])
    setEditingSellValues([])
    setEditingBuyIndex(null)
    setEditingSellIndex(null)
  }, [])

  const handleEditSave = useCallback(() => {
    const newAmounts: InstantTradingAmounts = {
      buyAmounts: [...editingBuyValues, ...instantTradingAmounts.buyAmounts.slice(4)],
      sellAmounts:
        tradeMode === "fixed"
          ? [...editingSellValues, ...instantTradingAmounts.sellAmounts.slice(4)]
          : instantTradingAmounts.sellAmounts,
      sellPercentages:
        tradeMode === "percent"
          ? [...editingSellValues, ...instantTradingAmounts.sellPercentages.slice(4)]
          : instantTradingAmounts.sellPercentages,
    }

    updateInstantTradingAmounts(newAmounts)
    handleEditCancel()
  }, [
    editingBuyValues,
    editingSellValues,
    tradeMode,
    handleEditCancel,
    instantTradingAmounts,
    updateInstantTradingAmounts,
  ])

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

  const switchTradeMode = useCallback(() => {
    const newMode = tradeMode === "fixed" ? "percent" : "fixed"
    setTradeMode(newMode)

    setEditingSellValues(
      newMode === "fixed"
        ? instantTradingAmounts.sellAmounts.slice(0, 4)
        : instantTradingAmounts.sellPercentages.slice(0, 4)
    )
  }, [
    setTradeMode,
    tradeMode,
    instantTradingAmounts.sellAmounts,
    instantTradingAmounts.sellPercentages,
  ])

  return (
    <div className="flex flex-col items-center gap-2 p-2">
      <div className="flex w-full items-center gap-1.5">
        <div className={cn("grid w-full grid-cols-4 gap-1.5")}>
          {tradeType === OrderType.BUY
            ? (isEditing ? editingBuyValues : instantTradingAmounts.buyAmounts.slice(0, 4)).map(
                (amountValue, index) => (
                  <div key={index} className="relative">
                    <ClickableInput
                      onInputClick={async () => {
                        if (!isEditing) {
                          await onSwap(amountValue)
                        } else {
                          setEditingBuyIndex(index)
                        }
                      }}
                      editMode={isEditing && editingBuyIndex === index}
                      type="number"
                      value={amountValue}
                      onChange={(e) => handleBuyValueChange(index, e.target.value)}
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
                      autoFocus={isEditing && editingBuyIndex === index}
                    />
                  </div>
                )
              )
            : (isEditing
                ? editingSellValues
                : tradeMode === "percent"
                  ? instantTradingAmounts.sellPercentages.slice(0, 4)
                  : instantTradingAmounts.sellAmounts.slice(0, 4)
              ).map((amountValue, index) => (
                <div key={index} className="relative">
                  <ClickableInput
                    onInputClick={async () => {
                      if (!isEditing) {
                        await onSwap(amountValue)
                      } else {
                        setEditingSellIndex(index)
                      }
                    }}
                    editMode={isEditing && editingSellIndex === index}
                    type="number"
                    value={amountValue}
                    onChange={(e) => handleSellValueChange(index, e.target.value)}
                    onBlur={handleInputBlur}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        handleInputBlur()
                      }
                    }}
                    suffix={tradeMode === "percent" ? "%" : undefined}
                    prefix={
                      tradeMode === "fixed" ? (
                        <Image
                          src="/Solana.svg"
                          alt=""
                          width={12}
                          height={12}
                          className="size-3 shrink-0 rounded-full border"
                        />
                      ) : undefined
                    }
                    className={cn(
                      "h-10 text-center text-xs",
                      !isEditing && "border-destructive hover:bg-destructive/10"
                    )}
                    autoFocus={isEditing && editingSellIndex === index}
                  />
                </div>
              ))}
        </div>

        {tradeType === OrderType.SELL && (
          <Button variant="outline" size="icon" onClick={switchTradeMode}>
            {tradeMode === "percent" ? (
              "%"
            ) : (
              <Image
                src="/Solana.svg"
                alt="SOL"
                width={12}
                height={12}
                className="size-4 shrink-0"
              />
            )}
          </Button>
        )}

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
