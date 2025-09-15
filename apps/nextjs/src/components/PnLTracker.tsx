"use client"

import type { DraggableAttributes } from "@dnd-kit/core"
import type { SyntheticListenerMap } from "@dnd-kit/core/dist/hooks/utilities"
import React, { useCallback, useEffect, useMemo, useState } from "react"
import Image from "next/image"
import { DndContext, DragEndEvent, useDraggable } from "@dnd-kit/core"
import { restrictToWindowEdges } from "@dnd-kit/modifiers"
import { GripHorizontal, RefreshCcw, RefreshCcwDot, X } from "lucide-react"
import { createPortal } from "react-dom"
import useLocalStorageState from "use-local-storage-state"

import { useCurrencyFormatter } from "@shotgun/hooks"

import useWalletDataClient from "~/app/trade/spot/_components/useWalletData"
import { Button } from "~/components/ui"

import { cn } from "@shotgun/utils"
import { formatAmount, formatPercentage, formatSolAmount } from "@shotgun/utils/format"
import { useSettingsStore } from "@shotgun/zustand"

import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/Tooltip"

export const PnlTrackerWidget = () => {
  const showPnLTracker = useSettingsStore((s) => s.pnlTracker)
  const setShowPnLTracker = useSettingsStore((s) => s.actions.setShowPnLTracker)

  return showPnLTracker ? <PnLTracker onClose={() => setShowPnLTracker(false)} /> : null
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
  const [isUsd, setIsUsd] = useState(false)
  //   const [isExpanded, setIsExpanded] = useState(false)

  const { totalWalletBalances } = useWalletDataClient()

  const [pnlTracker, setPnLTracker] = useLocalStorageState("pnl-tracker", {
    defaultValue: {
      amount: 0,
      value: 0,
      timestamp: Date.now(),
    },
  })

  //   const [selectedWallets, setSelectedWallets] = useState<string[]>(
  //     spotWallets.map((w) => w.address)
  //   )

  //   const selecteWalletsData = useMemo(() => {
  //     return {
  //       totalSolAmount: selectedWallets.reduce(
  //         (acc, w) => acc + (balancesByWallet[w]?.solAmount ?? 0),
  //         0
  //       ),
  //       totalSolValue: selectedWallets.reduce(
  //         (acc, w) => acc + (balancesByWallet[w]?.solValue ?? 0),
  //         0
  //       ),
  //     }
  //   }, [selectedWallets, balancesByWallet])

  const { pnlSol, pnlUsd } = useMemo(() => {
    return {
      pnlSol: totalWalletBalances.totalSolAmount - pnlTracker.amount,
      pnlUsd: totalWalletBalances.totalSolValue - pnlTracker.value,
    }
  }, [
    totalWalletBalances.totalSolAmount,
    totalWalletBalances.totalSolValue,
    pnlTracker.amount,
    pnlTracker.value,
  ])

  const currentPnLPercentage = useMemo(() => {
    return totalWalletBalances.totalSolAmount > 0
      ? (pnlSol / totalWalletBalances.totalSolAmount) * 100
      : 0
  }, [totalWalletBalances.totalSolAmount, pnlSol])

  const { formatCurrency } = useCurrencyFormatter()
  return (
    <>
      <div className="relative flex w-full items-center justify-between gap-2 px-2 py-1.5">
        <div className="flex items-center gap-2">
          {/* <MultiWalletSelectDropdown
            wallets={spotWallets.map((w) => w.address)}
            selectedWallets={selectedWallets}
            setSelectedWallets={setSelectedWallets}
          /> */}

          <Button variant="ghost" onClick={() => setIsUsd(!isUsd)}>
            <RefreshCcwDot size={16} className="stroke-foreground-secondary" />
            <p>{isUsd ? "USD" : "SOL"}</p>
          </Button>
        </div>

        <div
          {...dragHandleProps.listeners}
          {...dragHandleProps.attributes}
          className="hover:bg-border-secondary/20 absolute top-0 right-1/2 translate-x-1/2 -translate-y-1 cursor-move rounded p-1"
        >
          <GripHorizontal size={16} className="stroke-foreground-tertiary" />
        </div>

        <div className="flex items-center gap-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                onClick={() =>
                  setPnLTracker({
                    amount: totalWalletBalances.totalSolAmount,
                    value: totalWalletBalances.totalSolValue,
                    timestamp: Date.now(),
                  })
                }
              >
                <RefreshCcw size={16} className="stroke-foreground-secondary" />
              </Button>
            </TooltipTrigger>

            <TooltipContent>Reset PnL Tracker</TooltipContent>
          </Tooltip>

          <Button variant="ghost" size="icon" onClick={onClose}>
            <X size={16} className="stroke-foreground-secondary" />
          </Button>
        </div>
      </div>

      <div
        className="bg-primary/5 group relative flex w-full items-center justify-between bg-cover bg-center bg-no-repeat p-5"
        style={{ backgroundImage: "url('/PnlTracker.png')" }}
      >
        <div className="my-auto flex flex-col gap-1">
          <p className="font-semibold">Balance {isUsd ? "USD" : "SOL"}</p>

          <div className="flex items-center gap-2">
            {!isUsd && <Image src={"/Solana.svg"} alt="SOL" width={22} height={22} />}
            <p className="text-4xl font-bold">
              {isUsd
                ? formatCurrency(totalWalletBalances.totalSolValue)
                : formatAmount(totalWalletBalances.totalSolAmount)}
            </p>
          </div>

          <p className="text-foreground-secondary text-xs">
            {isUsd
              ? formatAmount(totalWalletBalances.totalSolAmount) + " SOL"
              : formatCurrency(totalWalletBalances.totalSolValue)}
          </p>
        </div>

        <div className="my-auto flex flex-col items-end gap-1">
          <p
            className={cn("text-end font-semibold", {
              "text-positive": pnlSol > 0,
              "text-destructive": pnlSol < 0,
            })}
          >
            {formatPercentage(currentPnLPercentage / 100, { signed: true })}
          </p>

          <div className="flex items-center gap-2">
            {!isUsd && <Image src={"/Solana.svg"} alt="SOL" width={22} height={22} />}
            <p
              className={cn("text-4xl font-bold", {
                "text-positive": pnlSol > 0,
                "text-destructive": pnlSol < 0,
              })}
            >
              {isUsd
                ? formatCurrency(pnlUsd, { signed: true })
                : formatAmount(pnlSol, { signed: true, precision: 2 })}
            </p>
          </div>
          <p className="text-foreground-secondary text-xs">
            {isUsd ? formatSolAmount(pnlSol) + " SOL" : formatCurrency(pnlUsd)}
          </p>
        </div>

        {/* <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="absolute inset-x-1 bottom-1 hidden h-5 items-center justify-center gap-1 rounded-md bg-white/5 text-center group-hover:flex hover:bg-white/10"
        >
          <ArrowDownCircle className="size-3" /> Expand
        </button> */}
      </div>
    </>
  )
}

function DraggablePanel({ onClose }: { onClose: () => void }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: "pnl-tracker-panel",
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
      className={`bg-popover flex w-[408px] flex-col items-center justify-center rounded border text-white select-none ${
        isDragging ? "opacity-80" : ""
      }`}
    >
      <Panel dragHandleProps={{ listeners, attributes }} onClose={onClose} />
    </div>
  )
}

export default function PnLTracker({ onClose }: { onClose: () => void }) {
  const [isDragging, setIsDragging] = useState(false)
  const [position, setPosition] = useState(() => ({
    x: (window.innerWidth - 408) / 2,
    y: (window.innerHeight - 408) / 2,
  }))

  const PANEL_WIDTH = 408
  const PANEL_HEIGHT = 174 // Approximate panel height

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
