import type { DraggableAttributes } from "@dnd-kit/core"
import type { SyntheticListenerMap } from "@dnd-kit/core/dist/hooks/utilities"
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react"
import Image from "next/image"
import { DndContext, DragEndEvent, useDraggable } from "@dnd-kit/core"
import { restrictToWindowEdges } from "@dnd-kit/modifiers"
import { ArrowLeftRight, Check, GripHorizontal, Pencil, X } from "lucide-react"
import { createPortal } from "react-dom"
import { toast } from "sonner"

import { useCurrencyFormatter } from "@shotgun/hooks"
import { SwapArgs } from "~/app/swap/_hooks/swapExecution"

import { txSendFailedToaster } from "~/app/swap/_components/SwapToaster"
import {
  MIN_SOL_BUY_AMOUNT,
  useBatchSwapMutation,
} from "~/app/trade/spot/_components/BuySellMobileForm"
import { validateWallets } from "~/app/trade/spot/_components/BuySellWidget/transactions"
import { parseInputValue } from "~/app/trade/spot/_components/BuySellWidget/utils"
import ClickableInput from "~/app/trade/spot/_components/ClickableInput"
import CurrentPresetListing from "~/app/trade/spot/_components/CurrentPresetListing"
import UserStats from "~/app/trade/spot/_components/UserStats"
import useWalletDataClient from "~/app/trade/spot/_components/useWalletData"
import WalletSelectionDropdown from "~/app/trade/spot/_components/WalletSelectionDropdown"
import { Button } from "~/components/ui"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { SOL_ADDRESS, SOLANA_DECIMALS, WSOL_ADDRESS } from "@shotgun/types/solana"
import { cn } from "@shotgun/utils"
import { formatAmount } from "@shotgun/utils/format"
import { useAccountStore } from "@shotgun/zustand"
import useSettingsStore, {
  InstantTradingAmounts,
  TPresetKey,
} from "@shotgun/zustand/useSettingsStore"

import useSpotTradingStore from "~/app/trade/spot/useSpotTradingStore"
import useTxClient from "~/context/TransactionsClientProvider"
import PresetsDialogV2 from "./PresetsDialogV2"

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

  const { sendTx } = useTxClient()
  const batchSwapMutation = useBatchSwapMutation()
  const { formatCurrency } = useCurrencyFormatter()
  const { walletBalances, balancesByWallet } = useWalletDataClient()

  const validArgs = useRef<SwapArgs[] | null>(null)
  const invalidWallets = useRef<{ address: string; error: string }[]>([])

  const tokenInfo = useSpotTradingStore((s) => s.tokenInfo)
  const presets = useSettingsStore((s) => s.trading.presets)
  const activeWallets = useAccountStore((s) => s.activeWallets)
  const activePreset = useSettingsStore((s) => s.trading.selectedPreset)
  const realtimeTokenInfo = useSpotTradingStore((s) => s.realTimeTokenInfo)
  const currentTokenAddress = useSpotTradingStore((s) => s.currentTokenAddress)
  const instantTradingAmounts = useSettingsStore((s) => s.instantTrading)
  const { updateInstantTradingAmounts } = useSettingsStore((s) => s.actions)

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

  const solBalances = activeWallets.reduce((acc, wallet) => {
    return acc + (balancesByWallet[wallet]?.solAmount ?? 0)
  }, 0)

  // Edit handlers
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

  const validateSellAmount = useCallback(
    (value: string, tradeMode: "fixed" | "percent") => {
      if (!tokenInfo) {
        toast.error("Token not found")
        return null
      }

      if (!Number(value)) {
        toast.error("Enter an amount")
        return null
      }

      invalidWallets.current = []

      let noBalances = true

      const invalid: { address: string; error: string }[] = []
      const valid: { wallet: string; amount: number }[] = []

      if (tradeMode === "percent") {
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

        if (noBalances) {
          toast.error(`No ${tokenSymbol} Balance`)
        }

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
          const percentageAmount = (Number(value) / 100) * amount

          return {
            amountWithDecimals: BigInt(Math.floor(percentageAmount * 10 ** tokenDecimals)),
            from_token: tokenInfo.metadata.address,
            to_token: WSOL_ADDRESS,
            preset: presets[activePreset].sell,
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

        validWalletsSellAmountMap = splitSellAmount(valid, Number(value))

        console.log("validWalletsSellAmountMap", validWalletsSellAmountMap)
        const validatedArgs = validWalletsSellAmountMap.map(({ wallet, sellAmount }) => ({
          amountWithDecimals: BigInt(Math.floor(sellAmount * 10 ** tokenDecimals)),
          from_token: tokenInfo.metadata.address,
          to_token: WSOL_ADDRESS,
          preset: presets[activePreset].sell,
          wallet_address: wallet,
          useWSol: null,
        }))

        invalidWallets.current = invalid
        validArgs.current = validatedArgs
      }
    },
    [activePreset, activeWallets, presets, tokenInfo, walletBalances]
  )

  const validateBuyAmount = useCallback(
    (value: string) => {
      if (!tokenInfo) {
        toast.error("Token not found")
        return null
      }

      if (!Number(value)) {
        toast.error("Enter an amount")
        return null
      }

      if (Number(value) < MIN_SOL_BUY_AMOUNT) {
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

        if (Number(inTokenBalance.balance) < Number(value)) {
          console.log("insufficient balance", wallet)
          invalid.push({ address: wallet, error: "Insufficient Balance" })
          continue
        }

        insufficientBalance = false

        valid.push(wallet)
      }

      if (noBalances || insufficientBalance) {
        toast.error(
          noBalances ? `No SOL Balance` : insufficientBalance ? `Insufficient SOL Balance` : ""
        )
      }

      if (valid.length <= 0) {
        validArgs.current = null
        invalidWallets.current = []
        return null
      }

      const validatedArgs = valid.map((wallet) => ({
        amountWithDecimals: BigInt(Math.floor(Number(value) * 10 ** 9)),
        from_token: WSOL_ADDRESS,
        to_token: tokenInfo.metadata.address,
        preset: presets[activePreset].buy,
        wallet_address: wallet,
        useWSol: null,
      }))

      invalidWallets.current = invalid
      validArgs.current = validatedArgs
    },
    [activePreset, activeWallets, presets, tokenInfo, walletBalances]
  )

  const onSwap = useCallback(
    async (value: string, tradeType: "buy" | "sell", tradeMode: "fixed" | "percent") => {
      const isBuy = tradeType === "buy"

      if (!tokenInfo) {
        toast.error("Token not found")
        return
      }

      const tokenDecimals = tokenInfo.metadata.decimals

      if (!tokenDecimals) {
        toast.error("No token decimals found for this token")
        return
      }

      if (Number(value) === 0) {
        toast.error("Enter an amount")
        return
      }

      if (tradeType === "buy") {
        validateBuyAmount(value)
      } else {
        validateSellAmount(value, tradeMode)
      }

      if (!validArgs.current) {
        // toast.error("No valid wallets with the given amount")
        return
      }

      const { valid, invalid } = validateWallets({
        swapArgs: validArgs.current,
        walletBalances: walletBalances ?? {},
        amount: value,
        inDecimals: isBuy ? SOLANA_DECIMALS : tokenDecimals,
        outDecimals: isBuy ? tokenDecimals : SOLANA_DECIMALS,
        currentPreset: presets[activePreset][tradeType],
        isBuy,
      })

      const allInvalidWallets = [...invalidWallets.current, ...invalid]

      if (allInvalidWallets.length) {
        txSendFailedToaster(allInvalidWallets)
      }

      if (!valid.length) {
        toast.error("No valid wallets")
        return
      }

      try {
        const res = await batchSwapMutation.mutateAsync(valid)

        for (const entry of res) {
          if (entry.hash === null) continue

          sendTx({
            type: tradeType,
            hash: entry.hash,
            wallet_address: entry.wallet_address,
            inToken: {
              address: isBuy ? WSOL_ADDRESS : tokenInfo.metadata.address,
              decimals: isBuy ? SOLANA_DECIMALS : tokenDecimals,
              symbol: isBuy ? "SOL" : (tokenInfo.metadata.symbol ?? tokenInfo.metadata.address),
            },
            outToken: {
              decimals: isBuy ? tokenDecimals : SOLANA_DECIMALS,
              symbol: isBuy ? (tokenInfo.metadata.symbol ?? tokenInfo.metadata.address) : "SOL",
            },
          })
        }
      } catch (error) {
        console.log("Error: batch swap", error)
      }
    },
    [
      tokenInfo,
      walletBalances,
      presets,
      activePreset,
      validateBuyAmount,
      validateSellAmount,
      batchSwapMutation,
      sendTx,
    ]
  )

  return (
    <>
      <div className="relative flex w-full items-center justify-between gap-2 px-2 py-1.5">
        <div className="flex items-center gap-2">
          <div className="h-7 gap-px rounded-sm border p-0.5 text-xs">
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
          {...dragHandleProps.listeners}
          {...dragHandleProps.attributes}
          className="hover:bg-border-secondary/20 absolute top-0 right-1/2 translate-x-1/2 -translate-y-1 cursor-move rounded p-1"
        >
          <GripHorizontal size={16} className="stroke-foreground-tertiary" />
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
            {formatAmount(solBalances, { precision: 2 })}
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
                    await onSwap(value, "buy", tradeMode)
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
              {
                abbreviate: true,
              }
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
                    await onSwap(amount, "sell", tradeMode)
                  }
                }}
                editMode={isEditing && editingSellIndex === key}
                type="text"
                value={amount}
                onChange={(e) => handleSellValueChange(key, e.target.value)}
                onBlur={handleInputBlur}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleInputBlur()
                  }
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
      className={`bg-popover flex w-[352px] flex-col items-center justify-center rounded border text-white select-none ${
        isDragging ? "opacity-80" : ""
      }`}
    >
      <Panel dragHandleProps={{ listeners, attributes }} onClose={onClose} />
    </div>
  )
}

export default function InstantTradingPanel({ onClose }: { onClose: () => void }) {
  const [isDragging, setIsDragging] = useState(false)
  const [position, setPosition] = useState(() => ({
    x: (window.innerWidth - 352) / 2,
    y: (window.innerHeight - 352) / 2,
  }))

  const PANEL_WIDTH = 352
  const PANEL_HEIGHT = 414 // Approximate panel height

  const constrainPosition = useCallback((x: number, y: number) => {
    const maxX = window.innerWidth - PANEL_WIDTH
    const maxY = window.innerHeight - PANEL_HEIGHT

    return {
      x: Math.max(0, Math.min(x, maxX)),
      y: Math.max(0, Math.min(y, maxY)),
    }
  }, [])

  const handleDragEnd = (event: DragEndEvent) => {
    const { delta } = event

    setPosition((prev) => {
      const newX = prev.x + delta.x
      const newY = prev.y + delta.y
      return constrainPosition(newX, newY)
    })
    setIsDragging(false)
  }

  // Handle window resize to keep panel within bounds
  useEffect(() => {
    const handleResize = () => {
      setPosition((prev) => constrainPosition(prev.x, prev.y))
    }

    window.addEventListener("resize", handleResize)
    return () => window.removeEventListener("resize", handleResize)
  }, [constrainPosition])

  return (
    <DndContext
      modifiers={[restrictToWindowEdges]}
      onDragStart={() => setIsDragging(true)}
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
