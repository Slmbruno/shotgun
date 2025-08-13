import React, { useState } from "react"
import Image from "next/image"
import { Banana, Fuel, HandCoins, Shield, ShieldOff } from "lucide-react"

import { useGetRecommendedBribeQuery, useGetRecommendedFeeQuery } from "@shotgun/hooks/swap"

import { parseInputValue } from "~/app/trade/spot/_components/BuySellWidget/utils"
import { Button, Checkbox, Input, Switch, TabSwitch } from "~/components/ui"
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/Dialog"
import { Label } from "~/components/ui/Label"

import { useSettingsStore } from "@shotgun/zustand"
import {
  DEFAULT_PRESET,
  TPresetKey,
  TradingPreset,
  TradingPresetSettings,
} from "@shotgun/zustand/useSettingsStore"

import { executionApiBaseUrl } from "~/constants"

// TODO: this is beeng used in multiple places, so we should try to refactor it (buysellwidget, swap, etc)
const TradePresetsDialog = ({ children }: { children: React.ReactNode }) => {
  const [open, setOpen] = useState(false)
  const [presetType, setPresetType] = useState<"buy" | "sell">("buy")

  const activePreset = useSettingsStore((s) => s.trading.selectedPreset)
  const presets = useSettingsStore((s) => s.trading.presets)

  const { updateTPreset, setTPreset } = useSettingsStore((s) => s.actions)

  const [selectedPreset, setSelectedPreset] = useState<TPresetKey>(activePreset)
  const [presetStates, setPresetStates] = useState<Record<TPresetKey, TradingPreset>>(presets)

  const { data: recommendedFee } = useGetRecommendedFeeQuery(executionApiBaseUrl)
  const { data: recommendedBribe } = useGetRecommendedBribeQuery(executionApiBaseUrl)

  const currentPreset = presetStates[selectedPreset][presetType]

  const handleValueChange = (key: keyof TradingPresetSettings, value: string | boolean) => {
    let newPreset = presetStates[selectedPreset]

    if (typeof value === "boolean") {
      newPreset = {
        ...newPreset,
        [presetType]: { ...newPreset[presetType], [key]: value },
      }
    } else {
      const sanitizedValue = parseInputValue(value)

      newPreset = {
        ...newPreset,
        [presetType]: { ...newPreset[presetType], [key]: sanitizedValue },
      }
    }

    setPresetStates((prev) => ({ ...prev, [selectedPreset]: newPreset }))
    updateTPreset(selectedPreset, newPreset)
  }

  const handleMultipleValueChange = (updates: Partial<TradingPresetSettings>) => {
    let newPreset = presetStates[selectedPreset]

    newPreset = {
      ...newPreset,
      [presetType]: { ...newPreset[presetType], ...updates },
    }

    setPresetStates((prev) => ({ ...prev, [selectedPreset]: newPreset }))
    updateTPreset(selectedPreset, newPreset)
  }

  const handleSave = () => {
    Object.entries(presetStates).forEach(([key, presetValue]) => {
      updateTPreset(key as TPresetKey, presetValue)
    })
    setTPreset(selectedPreset)
    setOpen(false)
  }

  const handleOpenChange = (isOpen: boolean) => {
    setOpen(isOpen)

    if (!isOpen) {
      setSelectedPreset(activePreset)
      setPresetStates(presets)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger>{children}</DialogTrigger>

      <DialogContent width="md">
        <DialogHeader>
          <DialogTitle>Preset Settings</DialogTitle>
        </DialogHeader>

        <DialogBody className="flex flex-col gap-6">
          <TabSwitch
            role="preset-tab"
            activeTab={selectedPreset}
            onChange={setSelectedPreset}
            tabs={[
              { label: "Preset 1", value: TPresetKey.P1 },
              { label: "Preset 2", value: TPresetKey.P2 },
              { label: "Preset 3", value: TPresetKey.P3 },
            ]}
          />
          <TabSwitch
            role="buy-sell-tab"
            activeTab={presetType}
            variant="buy-sell"
            onChange={setPresetType}
            tabs={[
              { label: "Buy", value: "buy" },
              { label: "Sell", value: "sell" },
            ]}
          />

          <div className="flex gap-3">
            <div className="flex flex-col gap-2">
              <p className="text-foreground-tertiary flex items-center gap-1 text-xs">
                <Fuel size={12} />
                Priority Fee
              </p>
              <Input
                disabled={currentPreset.autoFee}
                type="text"
                inputMode="numeric"
                pattern="[0-9]*[.,]?[0-9]*"
                placeholder={DEFAULT_PRESET.prioFee}
                suffix={<Image src="/Solana.svg" width={12} height={12} alt="Solana" />}
                value={
                  currentPreset.autoFee
                    ? (recommendedFee?.optimal.toString() ?? DEFAULT_PRESET.prioFee)
                    : currentPreset.prioFee
                }
                onChange={(e) => handleValueChange("prioFee", e.target.value)}
              />
            </div>

            <div className="flex flex-col gap-2">
              <p className="text-foreground-tertiary flex items-center gap-1 text-xs">
                <HandCoins size={12} />
                Bribe
              </p>
              <Input
                type="text"
                inputMode="numeric"
                placeholder={DEFAULT_PRESET.bribe}
                pattern="[0-9]*[.,]?[0-9]*"
                disabled={currentPreset.autoFee}
                suffix={<Image src="/Solana.svg" width={16} height={16} alt="Solana" />}
                value={
                  currentPreset.autoFee
                    ? (recommendedBribe?.medium.toString() ?? DEFAULT_PRESET.bribe)
                    : currentPreset.bribe
                }
                onChange={(e) => handleValueChange("bribe", e.target.value)}
              />
            </div>

            <div className="flex flex-col gap-2">
              <p className="text-foreground-tertiary flex items-center gap-1 text-xs">
                <Banana size={12} />
                Slippage
              </p>
              <Input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*[.,]?[0-9]*"
                placeholder={DEFAULT_PRESET.slippage}
                value={currentPreset.slippage}
                suffix="%"
                onChange={(e) => handleValueChange("slippage", e.target.value)}
              />
            </div>
          </div>

          <div className="flex items-center gap-5">
            <div className="flex items-center gap-2">
              <Checkbox
                checked={currentPreset.autoFee}
                onCheckedChange={(checked) => {
                  handleMultipleValueChange({
                    autoFee: checked === "indeterminate" ? false : checked,
                    prioFee: checked ? (recommendedFee?.optimal.toString() ?? "") : "",
                    bribe: checked ? (recommendedBribe?.medium.toString() ?? "") : "",
                  })
                }}
              />
              <Label className="whitespace-nowrap">Auto Fee</Label>
            </div>

            <Input
              type="text"
              inputMode="numeric"
              prefix="Max Fee"
              className="w-1/2"
              pattern="[0-9]*[.,]?[0-9]*"
              placeholder={DEFAULT_PRESET.maxFee}
              disabled={!currentPreset.autoFee}
              value={currentPreset.maxFee}
              suffix={<Image src="/Solana.svg" width={12} height={12} alt="Solana" />}
              onChange={(e) => handleValueChange("maxFee", e.target.value)}
            />

            <div className="flex items-center justify-between gap-2">
              <p className="text-foreground-tertiary flex items-center gap-1 whitespace-nowrap">
                {currentPreset.antiMEV ? (
                  <Shield className="size-3 shrink-0" />
                ) : (
                  <ShieldOff className="size-3 shrink-0" />
                )}
                MEV Protection
              </p>

              <Switch
                checked={currentPreset.antiMEV}
                onCheckedChange={(checked) => handleValueChange("antiMEV", checked)}
              />
            </div>
          </div>
        </DialogBody>

        <DialogFooter>
          <Button className="w-full" onClick={handleSave}>
            Save
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default TradePresetsDialog
