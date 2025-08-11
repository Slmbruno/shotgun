import React from "react"
import { Banana, Fuel, HandCoins, Shield, ShieldOff } from "lucide-react"

import { Separator } from "~/components/ui"

import { cn } from "@shotgun/utils"
import { formatAmount, formatPercentage } from "@shotgun/utils/format"
import { TradingPresetSettings } from "@shotgun/zustand/useSettingsStore"

type Props = {
  currentPreset: TradingPresetSettings
  className?: string
} & React.HTMLAttributes<HTMLDivElement>

const CurrentPresetListing = ({ currentPreset, className, ...props }: Props) => {
  return (
    <div className={cn("flex items-center gap-2", className)} {...props}>
      <div className="text-foreground-secondary flex items-center gap-1">
        <Banana className="text-foreground-tertiary size-3" />
        {formatPercentage(currentPreset.slippage)}
      </div>
      <Separator orientation="vertical" />
      <div className="text-foreground-secondary flex items-center gap-1">
        <Fuel className="text-foreground-tertiary size-3" />
        {formatAmount(currentPreset.prioFee, { precision: 2 })}
      </div>
      <Separator orientation="vertical" />
      <div className="text-foreground-secondary flex items-center gap-1">
        <HandCoins className="text-foreground-tertiary size-3" />
        {formatAmount(currentPreset.bribe, { precision: 2 })}
      </div>
      <Separator orientation="vertical" />
      <div className="text-foreground-secondary flex items-center gap-1">
        {currentPreset.antiMEV ? (
          <Shield className="text-foreground-tertiary size-3" />
        ) : (
          <ShieldOff className="text-foreground-tertiary size-3" />
        )}
        {currentPreset.antiMEV ? "On" : "Off"}
      </div>
    </div>
  )
}

export default CurrentPresetListing
