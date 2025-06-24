"use client"

import React, { useCallback, useMemo } from "react"
import Image from "next/image"
import { motion } from "framer-motion"
import { Banana, Fuel, HandCoins, Shield, ShieldOff, Zap } from "lucide-react"
import { TPageKey, TPresetKey } from "node_modules/@shotgun/zustand/src/useSettingsStore"

import { Input, Separator } from "~/components/ui"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { TrenchType } from "@shotgun/types/trenches"
import { cn } from "@shotgun/utils"
import { useSettingsStore } from "@shotgun/zustand"

import TradePresetsDialog from "./TradePresetsDialog"

type Props = {
  settings?: boolean
  amountPresetKey: TPageKey
  trenchType?: TrenchType
}

//TODO: reuse components
const TradeBar = React.memo(({ settings, amountPresetKey, trenchType }: Props) => {
  const amount = useSettingsStore((s) => s.trading.amount[amountPresetKey])

  const tabs = useSettingsStore((s) => s.trading.presets)
  const selectedPreset = useSettingsStore((s) => s.trading.selectedPreset)
  const trenchSelectedPreset = useSettingsStore((s) =>
    trenchType ? s.trading.trenchPreset[trenchType] : null
  )
  const { setTPreset, setTradingAmount, setTrenchPreset } = useSettingsStore((s) => s.actions)

  const activePreset = trenchType ? trenchSelectedPreset : selectedPreset

  // Memoize the tab keys to prevent unnecessary re-renders
  const tabKeys = useMemo(() => Object.keys(tabs), [tabs])

  // Memoize the amount change handler
  const handleAmountChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setTradingAmount(Number(e.target.value), amountPresetKey)
    },
    [setTradingAmount, amountPresetKey]
  )

  // Memoize the preset change handler
  const handlePresetChange = useCallback(
    (key: TPresetKey) => (e: React.MouseEvent) => {
      e.stopPropagation()
      trenchType ? setTrenchPreset(trenchType, key) : setTPreset(key)
    },
    [setTPreset, trenchType, setTrenchPreset]
  )

  return (
    <div className="border-input flex h-9 items-center rounded-md border">
      <div className="flex items-center gap-1 pl-2.5">
        <Zap size={12} className="stroke-muted-foreground fill-muted-foreground" />
        <Input
          type="number"
          min={0}
          step={0.0000000001}
          className="h-8 w-12 border-none bg-transparent"
          value={amount}
          inputClassname="px-0! text-end"
          onChange={handleAmountChange}
        />
      </div>

      <div className="border-input mx-2 grid size-[18px] place-content-center rounded-full border bg-black">
        <Image src="/Solana.svg" width={10} height={10} alt="SOL" />
      </div>

      <Separator orientation="vertical" className="bg-input h-9" />

      <div className={cn("relative flex gap-px p-px text-center")}>
        {tabKeys.map((key, index) => (
          <Tooltip key={index}>
            <TooltipTrigger asChild>
              <button
                type="button"
                onClick={handlePresetChange(key as TPresetKey)}
                className={cn(
                  "relative grid size-8 place-content-center rounded-sm whitespace-nowrap transition",
                  activePreset === (key as TPresetKey)
                    ? "text-positive-foreground"
                    : "text-muted-foreground hover:bg-accent"
                )}
              >
                <p className="relative z-10">{key}</p>

                {activePreset === (key as TPresetKey) && (
                  <motion.span
                    layoutId={`pill-tab-${key}-${trenchType}`}
                    transition={{ type: "spring", duration: 0.3 }}
                    className="bg-foreground/10 absolute inset-0 z-0 rounded-md transition-colors"
                  />
                )}
              </button>
            </TooltipTrigger>

            <TooltipContent side="bottom" align="center">
              <div className="text-muted-foreground flex flex-col gap-1 text-xs">
                <div className="flex items-center gap-1">
                  <Banana className="size-2.5 opacity-60" />
                  <p>{tabs[key as TPresetKey].buyPreset.slippage}%</p>
                </div>
                <div className="flex items-center gap-1">
                  <Fuel className="size-2.5 opacity-60" />
                  <p>{tabs[key as TPresetKey].sellPreset.prioFee}%</p>
                </div>
                <div className="flex items-center gap-1">
                  <HandCoins className="size-2.5 opacity-60" />
                  <p>{tabs[key as TPresetKey].sellPreset.bribe}%</p>
                </div>
                <div className="flex items-center gap-1">
                  {tabs[key as TPresetKey].sellPreset.antiMEV ? (
                    <Shield className="size-2.5 opacity-60" />
                  ) : (
                    <ShieldOff className="size-2.5 opacity-60" />
                  )}
                  <p>{tabs[key as TPresetKey].sellPreset.antiMEV ? "On" : "Off"}</p>
                </div>
              </div>
            </TooltipContent>
          </Tooltip>
        ))}
      </div>

      {settings && (
        <>
          <Separator orientation="vertical" className="bg-input h-9" />

          <TradePresetsDialog />
        </>
      )}
    </div>
  )
})

TradeBar.displayName = "TradeBar"

export default TradeBar
