"use client"

import Image from "next/image"
import { motion } from "framer-motion"
import { Zap } from "lucide-react"
import { TPageKey, TPresetKey } from "node_modules/@shotgun/zustand/src/useSettingsStore"

import { Input, Separator } from "~/components/ui"

import { cn } from "@shotgun/utils"
import { useSettingsStore } from "@shotgun/zustand"

import TradePresetsDialog from "./TradePresetsDialog"

type Props = {
  settings?: boolean
  pageKey: TPageKey
}

//TODO: reuse components
const TradeBar = ({ settings, pageKey }: Props) => {
  const amount = useSettingsStore((s) => s.trading.amount[pageKey])

  const tabs = useSettingsStore((s) => s.trading.presets)
  const activePreset = useSettingsStore((s) => s.trading.selectedPreset)
  const { setTPreset, setTradingAmount } = useSettingsStore((s) => s.actions)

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
          onChange={(e) => setTradingAmount(Number(e.target.value), pageKey)}
        />
      </div>

      <div className="border-border mx-2 grid size-8 place-content-center rounded-full border bg-black">
        <Image src="/Solana.svg" width={20} height={20} alt="SOL" />
      </div>

      <Separator orientation="vertical" className="bg-input h-9" />

      <div className={cn("relative flex gap-px p-px text-center")}>
        {Object.keys(tabs).map((key, index) => (
          <button
            key={index}
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              setTPreset(key as TPresetKey)
            }}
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
                layoutId={`pill-tab-${key}`}
                transition={{ type: "spring", duration: 0.3 }}
                className="bg-foreground/10 absolute inset-0 z-0 rounded-md transition-colors"
              />
            )}
          </button>
        ))}
      </div>

      <Separator orientation="vertical" className="bg-input h-9" />

      {settings && <TradePresetsDialog />}
    </div>
  )
}

export default TradeBar
