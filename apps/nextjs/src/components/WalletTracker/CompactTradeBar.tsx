"use client"

import React from "react"
import Image from "next/image"
import { Zap } from "lucide-react"

import TradePresetsDialog from "~/app/_trending/_components/TradePresetsDialog"
import { parseInputValue } from "~/app/trade/spot/_components/BuySellWidget/utils"
import { Button, Input } from "~/components/ui"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { useSettingsStore } from "@shotgun/zustand"
import { TPageKey } from "@shotgun/zustand/useSettingsStore"

type Props = {
  amountPresetKey: TPageKey
}

//TODO: refactor with TradeBar
const CompactTradeBar = ({ amountPresetKey }: Props) => {
  const amount = useSettingsStore((s) => s.trading.amount[amountPresetKey])

  const selectedPreset = useSettingsStore((s) => s.trading.selectedPreset)
  const { setTradingAmount } = useSettingsStore((s) => s.actions)

  return (
    <div className="flex items-center gap-1">
      <div className="flex h-6 items-center rounded-md border">
        <div className="flex items-center gap-1 pl-2.5">
          <Zap size={12} className="stroke-foreground-tertiary fill-foreground-tertiary" />
          <Tooltip>
            <TooltipTrigger asChild>
              <Input
                type="text"
                value={amount}
                className="h-6 w-8 border-none bg-transparent"
                placeholder="0.001"
                inputClassname="px-0! text-end text-xs!"
                onChange={(e) => setTradingAmount(parseInputValue(e.target.value), amountPresetKey)}
              />
            </TooltipTrigger>
            <TooltipContent side="bottom" align="center">
              <p>Select quick buy amount</p>
            </TooltipContent>
          </Tooltip>
        </div>

        <div className="mx-2 grid size-2 place-content-center lg:size-3">
          <Image src="/Solana.svg" width={12} height={12} alt="SOL" />
        </div>
      </div>

      <TradePresetsDialog>
        <Button variant="ghost" size="icon" className="size-6! p-0! text-xs font-bold">
          {selectedPreset}
        </Button>
      </TradePresetsDialog>
    </div>
  )
}

export default CompactTradeBar
