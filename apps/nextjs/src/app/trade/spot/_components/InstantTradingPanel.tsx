import type { DraggableAttributes } from "@dnd-kit/core"
import type { SyntheticListenerMap } from "@dnd-kit/core/dist/hooks/utilities"
import React, { useCallback, useMemo, useState } from "react"
import Image from "next/image"
import { DndContext, useDraggable } from "@dnd-kit/core"
import { restrictToWindowEdges } from "@dnd-kit/modifiers"
import { ArrowLeftRight, Check, GripHorizontal, Pencil, X } from "lucide-react"
import { createPortal } from "react-dom"

import useSendTransactions from "../_hooks/useSendTransactions"
import { useCurrencyFormatter, useSolPrice } from "@shotgun/hooks"
import { useDraggablePosition } from "~/hooks/useDraggablePosition"

import { parseInputValue } from "~/app/trade/spot/_components/BuySellWidget/utils"
import ClickableInput from "~/app/trade/spot/_components/ClickableInput"
import CurrentPresetListing from "~/app/trade/spot/_components/CurrentPresetListing"
import UserStats from "~/app/trade/spot/_components/UserStats"
import useWalletDataClient from "~/app/trade/spot/_components/useWalletData"
import WalletSelectionDropdown from "~/app/trade/spot/_components/WalletSelectionDropdown"
import { Button } from "~/components/ui"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { OrderType } from "@shotgun/types/execution"
import { cn } from "@shotgun/utils"
import { formatAmount } from "@shotgun/utils/format"
import { useAccountStore } from "@shotgun/zustand"
import useSettingsStore, {
  InstantTradingAmounts,
  TPresetKey,
} from "@shotgun/zustand/useSettingsStore"

import useSpotTradingStore from "~/app/trade/spot/useSpotTradingStore"
import { solanaApiBaseUrl } from "~/constants"
import PresetsDialogV2 from "./PresetsDialogV2"
import useValidateTradeAmount from "./useValidateTradeAmount"
import { useWalletBalancesStore } from "./useWalletBalancesStore"

export const toBigInt = (amt: number, decimals: number) => BigInt(Math.floor(amt * 10 ** decimals))

const PresetTabButton = ({
  preset,
  active,
  onClick,
}: {
  preset: TPresetKey
  active: boolean
  onClick: () => void
}) => {
  const { setTPreset } = useSettingsStore((s) => s.actions)

  if (active) {
    return (
      <Tooltip>
        <TooltipTrigger
          onClick={onClick}
          className={cn(
            "text-foreground-tertiary hover:bg-accent h-full w-8 rounded-sm px-2 py-0.5 text-center",
            "bg-border-secondary text-primary font-bold"
          )}
        >
          {preset}
        </TooltipTrigger>

        <TooltipContent>Edit Presets</TooltipContent>
      </Tooltip>
    )
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          onClick={() => setTPreset(preset)}
          className={cn(
            "text-foreground-tertiary hover:bg-accent h-full w-8 rounded-sm px-2 py-0.5 text-center"
          )}
        >
          {preset}
        </button>
      </TooltipTrigger>

      <TooltipContent>Trading Preset {preset.split("P")[1]}</TooltipContent>
    </Tooltip>
  )
}

export type InvalidWallet = { address: string; error: string }

const Panel = ({
  dragHandleProps,
  onClose,
}: {
  dragHandleProps: {
    listeners: SyntheticListenerMap | undefined
    attributes: DraggableAttributes
  }
  onClose: () => void
}) => {
  const [showPresetModal, setShowPresetModal] = useState(false)
  const tradeMode = useSettingsStore((s) => s.tradeMode)
  const { setTradeMode } = useSettingsStore((s) => s.actions)
  const [isEditing, setIsEditing] = useState(false)
  const [editingBuyValues, setEditingBuyValues] = useState<string[]>([])
  const [editingSellValues, setEditingSellValues] = useState<string[]>([])
  const [editingBuyIndex, setEditingBuyIndex] = useState<number | null>(null)
  const [editingSellIndex, setEditingSellIndex] = useState<number | null>(null)

  const { formatCurrency } = useCurrencyFormatter()
  const { balancesByWallet } = useWalletDataClient()
  const sendSwapTransactions = useSendTransactions()
  const validateTradeAmount = useValidateTradeAmount()

  const walletBalances = useWalletBalancesStore((s) => s.balances)
  const tokenInfo = useSpotTradingStore((s) => s.tokenInfo)
  const presets = useSettingsStore((s) => s.trading.presets)
  const activeWallets = useAccountStore((s) => s.activeWallets)
  const activePreset = useSettingsStore((s) => s.trading.selectedPreset)
  const realtimeTokenInfo = useSpotTradingStore((s) => s.realTimeTokenInfo)
  const currentTokenAddress = useSpotTradingStore((s) => s.currentTokenAddress)
  const instantTradingAmounts = useSettingsStore((s) => s.instantTrading)
  const { updateInstantTradingAmounts } = useSettingsStore((s) => s.actions)

  const solPrice = useSolPrice(solanaApiBaseUrl)

  const aggregatedInTokenBalance = useMemo(() => {
    if (!tokenInfo?.metadata.decimals) return 0

    const value = Object.entries(walletBalances)
      .filter(([wallet]) => activeWallets.includes(wallet))
      .reduce(
        (acc, [_, entry]) => (acc += Number(entry[tokenInfo.metadata.address]?.balance ?? 0)),
        0
      )

    return value.toFixed(tokenInfo.metadata.decimals)
  }, [tokenInfo, walletBalances, activeWallets])

  const aggregatedSolBalance = useMemo(
    () =>
      activeWallets.reduce((acc, wallet) => acc + Number(balancesByWallet[wallet]?.solAmount), 0),
    [activeWallets, balancesByWallet]
  )

  const handleEditStart = useCallback(() => {
    setIsEditing(true)
    setEditingBuyValues(instantTradingAmounts.buyAmounts)
    setEditingSellValues(
      tradeMode === "fixed"
        ? instantTradingAmounts.sellAmounts
        : instantTradingAmounts.sellPercentages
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
      buyAmounts: editingBuyValues,
      sellAmounts: tradeMode === "fixed" ? editingSellValues : instantTradingAmounts.sellAmounts,
      sellPercentages:
        tradeMode === "percent" ? editingSellValues : instantTradingAmounts.sellPercentages,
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

  const handleSellValueChange = useCallback((index: number, value: string) => {
    setEditingSellValues((prev) => {
      const newValues = [...prev]
      newValues[index] = parseInputValue(value)
      return newValues
    })
  }, [])

  const handleInputBlur = useCallback(() => {
    setEditingBuyIndex(null)
    setEditingSellIndex(null)
  }, [])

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

  return (
    <>
      <div className="relative flex w-full items-center justify-between gap-2 px-2 py-1.5">
        <div className="flex items-center gap-2">
          <div className="flex h-7 gap-px rounded-sm border p-0.5 text-xs">
            <PresetTabButton
              preset={TPresetKey.P1}
              active={activePreset === TPresetKey.P1}
              onClick={() => setShowPresetModal(true)}
            />
            <PresetTabButton
              preset={TPresetKey.P2}
              active={activePreset === TPresetKey.P2}
              onClick={() => setShowPresetModal(true)}
            />
            <PresetTabButton
              preset={TPresetKey.P3}
              active={activePreset === TPresetKey.P3}
              onClick={() => setShowPresetModal(true)}
            />
          </div>

          <PresetsDialogV2 open={showPresetModal} onOpenChange={setShowPresetModal} />

          <div>
            {isEditing ? (
              <>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="ghost" size="iconSmall" onClick={handleEditSave}>
                      <Check size={12} />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Save</TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="ghost" size="iconSmall" onClick={handleEditCancel}>
                      <X size={12} />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Cancel Edits</TooltipContent>
                </Tooltip>
              </>
            ) : (
              <Button variant="ghost" size="iconSmall" onClick={handleEditStart}>
                <Pencil size={12} />
              </Button>
            )}
          </div>
        </div>

        <div
          className="size-full cursor-move"
          {...dragHandleProps.listeners}
          {...dragHandleProps.attributes}
        >
          <div className="absolute top-0 right-1/2 translate-x-1/2 -translate-y-1">
            <GripHorizontal size={16} className="stroke-foreground-tertiary" />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <WalletSelectionDropdown instant />

          <Button variant="ghost" size="icon" onClick={onClose}>
            <X size={16} className="stroke-foreground-secondary" />
          </Button>
        </div>
      </div>

      <div className="flex size-full flex-col gap-3 border-y p-3">
        <div className="flex items-center justify-between gap-1">
          <p>Buy</p>
          <div className="flex items-center gap-1">
            <Image src="/Solana.svg" width={12} height={12} alt="SOL" />
            {formatAmount(aggregatedSolBalance, { precision: 2 })}
          </div>
        </div>

        <div className="grid grid-cols-4 gap-2">
          {(isEditing ? editingBuyValues : instantTradingAmounts.buyAmounts).map((value, key) => (
            <div key={key} className="relative">
              <ClickableInput
                onInputClick={async () => {
                  if (isEditing) {
                    setEditingBuyIndex(key)
                  } else {
                    await onSwap(value, OrderType.BUY, tradeMode)
                  }
                }}
                editMode={isEditing && editingBuyIndex === key}
                type="text"
                inputClassname={cn("text-center", { "text-positive cursor-pointer!": !isEditing })}
                value={value}
                onChange={(e) => handleBuyValueChange(key, e.target.value)}
                onBlur={handleInputBlur}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleInputBlur()
                  }
                }}
                className={`h-8 text-center text-xs font-bold ${
                  isEditing ? "border-blue-400" : "border-positive hover:bg-positive/10"
                }`}
                autoFocus={isEditing && editingBuyIndex === key}
              />
            </div>
          ))}
        </div>
        <CurrentPresetListing currentPreset={presets[activePreset].buy} />
      </div>
      <div className="flex size-full flex-col gap-3 border-y p-3">
        <div className="flex items-center justify-between gap-1">
          <div className="flex items-center gap-2">
            <p>Sell</p>
            <button
              onClick={() => setTradeMode(tradeMode === "fixed" ? "percent" : "fixed")}
              className="hover:bg-accent flex items-center gap-1 rounded-md p-1"
            >
              <p className="w-6 text-xs">{tradeMode === "fixed" ? "SOL" : "%"}</p>
              <ArrowLeftRight className="stroke-foreground-secondary hover:stroke-foreground size-3" />
            </button>
          </div>

          <p className="text-foreground-tertiary text-xs">
            {formatAmount(aggregatedInTokenBalance, { abbreviate: true })}{" "}
            {tokenInfo?.metadata.symbol}
            {" • "}
            {formatCurrency(
              Number(aggregatedInTokenBalance) * (realtimeTokenInfo?.pool.price ?? 0),
              { abbreviate: true }
            )}
          </p>
        </div>

        <div className="grid grid-cols-4 gap-2">
          {(isEditing
            ? editingSellValues
            : tradeMode === "fixed"
              ? instantTradingAmounts.sellAmounts
              : instantTradingAmounts.sellPercentages
          ).map((amount, key) => (
            <div key={key} className="relative">
              <ClickableInput
                onInputClick={async () => {
                  if (isEditing) {
                    setEditingSellIndex(key)
                  } else {
                    //TODO: check
                    const valueInToken =
                      tradeMode === "fixed"
                        ? (Number(amount) * (solPrice.data?.price ?? 0)) /
                          (realtimeTokenInfo?.pool.price ?? 0)
                        : Number(amount)

                    await onSwap(valueInToken.toString(), OrderType.SELL, tradeMode)
                  }
                }}
                editMode={isEditing && editingSellIndex === key}
                type="text"
                value={amount}
                onChange={(e) => handleSellValueChange(key, e.target.value)}
                onBlur={handleInputBlur}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleInputBlur()
                }}
                inputClassname={cn("text-center", {
                  "text-destructive cursor-pointer!": !isEditing,
                })}
                className={`h-8 text-xs font-bold ${
                  isEditing ? "border-blue-400" : "border-destructive hover:bg-destructive/10"
                }`}
                {...(tradeMode === "percent" && { suffix: "%" })}
                autoFocus={isEditing && editingSellIndex === key}
              />
            </div>
          ))}
        </div>
        <CurrentPresetListing currentPreset={presets[activePreset].sell} />
      </div>
      <UserStats tokenAddress={currentTokenAddress ?? ""} instant />
    </>
  )
}

function DraggablePanel({ onClose }: { onClose: () => void }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: "instant-trading-panel",
  })

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
      }
    : undefined

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`bg-popover flex w-[352px] flex-col items-center justify-center rounded border select-none ${
        isDragging ? "opacity-80" : ""
      }`}
    >
      <Panel dragHandleProps={{ listeners, attributes }} onClose={onClose} />
    </div>
  )
}

export default function InstantTradingPanel({ onClose }: { onClose: () => void }) {
  const { position, isDragging, handleDragEnd, handleDragStart } = useDraggablePosition({
    panelWidth: 352,
    panelHeight: 414,
    localStorageKey: "instant-trading-panel-position",
  })

  return (
    <DndContext
      modifiers={[restrictToWindowEdges]}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div
        className="fixed z-50"
        style={{
          left: position.x,
          top: position.y,
        }}
      >
        <DraggablePanel onClose={onClose} />
      </div>

      {isDragging &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] cursor-move bg-transparent"
            style={{
              pointerEvents: "auto",
              userSelect: "none",
              touchAction: "none",
            }}
          />,
          document.body
        )}
    </DndContext>
  )
}
