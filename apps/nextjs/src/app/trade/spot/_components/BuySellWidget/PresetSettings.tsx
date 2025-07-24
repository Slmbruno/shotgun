"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { Banana, Fuel, HandCoins, Shield, ShieldOff } from "lucide-react"

import { useGetRecommendedBribeQuery, useGetRecommendedFeeQuery } from "@shotgun/hooks/swap"

import { Checkbox, Input, Separator, Switch, TabSwitch } from "~/components/ui"
import { Label } from "~/components/ui/Label"

import { formatAmount, formatPercentage } from "@shotgun/utils/format"
import { useSettingsStore } from "@shotgun/zustand"
import {
  DEFAULT_PRESET,
  TPresetKey,
  TradingPreset,
  TradingPresetSettings,
} from "@shotgun/zustand/useSettingsStore"

import { executionApiBaseUrl } from "~/constants"
import { parseInputValue } from "./utils"

const PresetSettings = ({ tradeType }: { tradeType: "buy" | "sell"; showPresets?: boolean }) => {
  const [presetType, setPresetType] = useState<"buy" | "sell">(tradeType)
  const [showPresetSettings, setShowPresetSettings] = useState(false)

  const presets = useSettingsStore((s) => s.trading.presets)
  const activePreset = useSettingsStore((s) => s.trading.selectedPreset)
  const { updateTPreset, setTPreset } = useSettingsStore((s) => s.actions)

  const [selectedPreset, setSelectedPreset] = useState<TPresetKey>(activePreset)
  const [presetStates, setPresetStates] = useState<Record<TPresetKey, TradingPreset>>(presets)

  const currentPreset = presetStates[selectedPreset][presetType]

  const { data: recommendedFee } = useGetRecommendedFeeQuery(executionApiBaseUrl)
  const { data: recommendedBribe } = useGetRecommendedBribeQuery(executionApiBaseUrl)

  // update tab without re-rendering the component
  useEffect(() => {
    setPresetType(tradeType)
  }, [tradeType])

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

  return (
    <>
      <div
        className="flex cursor-pointer items-center justify-center gap-2 py-2 hover:underline"
        onClick={() => setShowPresetSettings(!showPresetSettings)}
      >
        <div className="text-muted-foreground flex items-center gap-1">
          <Banana className="size-3 opacity-50" />
          {formatPercentage(currentPreset.slippage)}
        </div>
        <Separator orientation="vertical" />
        <div className="text-muted-foreground flex items-center gap-1">
          <Fuel className="size-3 opacity-50" />
          {formatAmount(currentPreset.prioFee, { precision: 2 })}
        </div>
        <Separator orientation="vertical" />
        <div className="text-muted-foreground flex items-center gap-1">
          <HandCoins className="size-3 opacity-50" />
          {formatAmount(currentPreset.bribe, { precision: 2 })}
        </div>
        <Separator orientation="vertical" />
        <div className="text-muted-foreground flex items-center gap-1">
          {currentPreset.antiMEV ? (
            <Shield className="size-3 opacity-50" />
          ) : (
            <ShieldOff className="size-3 opacity-50" />
          )}
          {currentPreset.antiMEV ? "On" : "Off"}
        </div>
      </div>

      <Separator />

      <div className="p-3">
        <TabSwitch
          role="preset-tab"
          activeTab={activePreset}
          onChange={(value) => {
            setTPreset(value)
            setSelectedPreset(value)
            setShowPresetSettings((prev) => {
              if (!prev) return true

              if (activePreset === value) return false

              return true
            })
          }}
          tabs={[
            { label: "Preset 1", value: TPresetKey.P1 },
            { label: "Preset 2", value: TPresetKey.P2 },
            { label: "Preset 3", value: TPresetKey.P3 },
          ]}
        />
      </div>

      {showPresetSettings && (
        <>
          <div className="px-3">
            <TabSwitch
              role="buy-sell-tab-secondary"
              activeTab={presetType}
              variant="buy-sell"
              onChange={setPresetType}
              tabs={[
                { label: "Buy", value: "buy" },
                { label: "Sell", value: "sell" },
              ]}
            />
          </div>

          <Separator className="my-4" />

          <div className="flex flex-col gap-4 px-3 pb-2">
            <div className="flex gap-3">
              <div className="flex flex-col gap-2">
                <p className="text-muted-foreground flex items-center gap-1 text-xs">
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
                <p className="text-muted-foreground flex items-center gap-1 text-xs">
                  <HandCoins size={12} />
                  Bribe
                </p>
                <Input
                  type="text"
                  inputMode="numeric"
                  placeholder={DEFAULT_PRESET.bribe}
                  pattern="[0-9]*[.,]?[0-9]*"
                  disabled={currentPreset.autoFee}
                  suffix={<Image src="/Solana.svg" width={12} height={12} alt="Solana" />}
                  value={
                    currentPreset.autoFee
                      ? (recommendedBribe?.medium.toString() ?? DEFAULT_PRESET.bribe)
                      : currentPreset.bribe
                  }
                  onChange={(e) => handleValueChange("bribe", e.target.value)}
                />
              </div>

              <div className="flex flex-col gap-2">
                <p className="text-muted-foreground flex items-center gap-1 text-xs">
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

            <div className="flex items-center justify-between gap-5">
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
                prefix="Max Fee"
                className="w-1/2"
                inputMode="numeric"
                pattern="[0-9]*[.,]?[0-9]*"
                placeholder={DEFAULT_PRESET.maxFee}
                disabled={!currentPreset.autoFee}
                value={currentPreset.maxFee}
                suffix={<Image src="/Solana.svg" width={12} height={12} alt="Solana" />}
                onChange={(e) => handleValueChange("maxFee", e.target.value)}
              />
            </div>

            <div className="flex items-center justify-between gap-2">
              <p className="text-muted-foreground flex items-center gap-1 whitespace-nowrap">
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
        </>
      )}
    </>
  )
}

export default PresetSettings
