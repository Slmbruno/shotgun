"use client"

import React, { useEffect, useMemo } from "react"
import Image from "next/image"
import { motion } from "framer-motion"
import { Banana, Fuel, HandCoins, Settings2, Shield, ShieldOff, Zap } from "lucide-react"

import { parseInputValue } from "~/app/trade/spot/_components/BuySellWidget/utils"
import { Input, Separator } from "~/components/ui"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { CurveStatus } from "@shotgun/types/trending"
import { cn } from "@shotgun/utils"
import { useSettingsStore } from "@shotgun/zustand"
import { TPageKey, TPresetKey } from "@shotgun/zustand/useSettingsStore"

import TradePresetsDialog from "./TradePresetsDialog"

type Props = {
  settings?: boolean
  amountPresetKey: TPageKey
  trenchType?: CurveStatus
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

  const tabKeys = useMemo(() => Object.keys(tabs), [tabs])

  useEffect(() => {
    console.log("amount", amount)
  }, [amount])

  return (
    <div className="flex h-7 items-center rounded-sm border lg:h-9">
      <div className="flex items-center gap-1 pl-2.5">
        <Zap size={12} className="stroke-foreground-tertiary fill-foreground-tertiary" />
        <Tooltip>
          <TooltipTrigger asChild>
            <Input
              type="text"
              className={cn("h-7 w-12 border-none bg-transparent lg:h-8")}
              value={amount}
              placeholder="0.001"
              inputClassname="px-0! text-end text-xs lg:text-sm"
              onChange={(e) => setTradingAmount(parseInputValue(e.target.value), amountPresetKey)}
            />
          </TooltipTrigger>
          <TooltipContent side="bottom" align="center">
            <p>Select quick buy amount</p>
          </TooltipContent>
        </Tooltip>
      </div>

      <div className="grid size-7 place-content-center lg:mx-2 lg:size-3">
        <Image src="/Solana.svg" width={12} height={12} alt="SOL" />
      </div>

      <>
        <Separator orientation="vertical" className="h-7 lg:h-9" />

        <div className="relative flex h-full gap-0.5 p-px text-center lg:gap-px">
          {tabKeys.map((key, index) => (
            <Tooltip key={index}>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    trenchType
                      ? setTrenchPreset(trenchType, key as TPresetKey)
                      : setTPreset(key as TPresetKey)
                  }}
                  className={cn(
                    "relative grid size-6 place-content-center rounded-sm text-xs whitespace-nowrap transition lg:size-8 lg:text-sm",
                    activePreset === (key as TPresetKey)
                      ? "text-primary font-semibold"
                      : "text-foreground-tertiary hover:bg-accent"
                  )}
                >
                  <p className="relative z-10">{key}</p>

                  {activePreset === (key as TPresetKey) && (
                    <motion.span
                      layoutId={`pill-tab-${key}-${trenchType ?? "default"}`}
                      transition={{ type: "spring", duration: 0.3 }}
                      style={{ opacity: 0.1 }}
                      className="bg-primary absolute inset-0 z-0 rounded-xs transition-colors"
                    />
                  )}
                </button>
              </TooltipTrigger>

              <TooltipContent side="bottom" align="center">
                <p className="mb-2">Trading Preset {index + 1}</p>
                <div className="text-foreground-tertiary flex flex-col gap-1 text-xs">
                  <div className="flex items-center gap-1">
                    <Banana className="size-2.5 opacity-60" />
                    <p>{tabs[key as TPresetKey].buy.slippage}%</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <Fuel className="size-2.5 opacity-60" />
                    <p>{tabs[key as TPresetKey].buy.prioFee}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <HandCoins className="size-2.5 opacity-60" />
                    <p>{tabs[key as TPresetKey].buy.bribe}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    {tabs[key as TPresetKey].buy.antiMEV ? (
                      <Shield className="size-2.5 opacity-60" />
                    ) : (
                      <ShieldOff className="size-2.5 opacity-60" />
                    )}
                    <p>{tabs[key as TPresetKey].buy.antiMEV ? "On" : "Off"}</p>
                  </div>
                </div>
              </TooltipContent>
            </Tooltip>
          ))}
        </div>
      </>

      {settings && (
        <>
          <Separator orientation="vertical" className="h-8 lg:h-9" />

          <TradePresetsDialog>
            <div className="grid size-[34px] place-content-center">
              <Settings2 size={16} className="stroke-foreground-secondary" />
            </div>
          </TradePresetsDialog>
        </>
      )}
    </div>
  )
})

TradeBar.displayName = "TradeBar"

export default TradeBar
