"use client"

import { useEffect, useMemo, useState } from "react"
import Image from "next/image"
import { Banana, Fuel, HandCoins, Shield, ShieldOff } from "lucide-react"

import { useGetRecommendedBribeQuery, useGetRecommendedFeeQuery } from "@shotgun/hooks/swap"

import { Checkbox, Input, Switch, TabSwitch } from "~/components/ui"
import { Label } from "~/components/ui/Label"

import { OrderType, TradingPresetSettings } from "@shotgun/types/execution"
import { useSettingsStore } from "@shotgun/zustand"
import { DEFAULT_PRESET, TPresetKey, TradingPreset } from "@shotgun/zustand/useSettingsStore"

import { executionApiBaseUrl } from "~/constants"
import CurrentPresetListing from "../CurrentPresetListing"
import { parseInputValue } from "./utils"

const PresetSettings = ({ tradeType }: { tradeType: OrderType }) => {
  const [presetType, setPresetType] = useState<OrderType>(tradeType)

  const presets = useSettingsStore((s) => s.trading.presets)
  const activePreset = useSettingsStore((s) => s.trading.selectedPreset)
  const { updateTPreset, setTPreset } = useSettingsStore((s) => s.actions)
  const [showPresetSettings, setShowPresetSettings] = useState(true)
  const [selectedPreset, setSelectedPreset] = useState<TPresetKey>(activePreset)
  const [presetStates, setPresetStates] = useState<Record<TPresetKey, TradingPreset>>(presets)

  const currentPreset = useMemo(
    () => presetStates[selectedPreset][presetType],
    [presetStates, selectedPreset, presetType]
  )

  const { data: recommendedFee } = useGetRecommendedFeeQuery(executionApiBaseUrl)
  const { data: recommendedBribe } = useGetRecommendedBribeQuery(executionApiBaseUrl)

  useEffect(() => {
    console.log("currentPreset", currentPreset)
  }, [currentPreset])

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
      <div onClick={() => setShowPresetSettings(!showPresetSettings)}>
        <CurrentPresetListing
          currentPreset={currentPreset}
          className="cursor-pointer justify-center py-2 hover:underline"
        />
      </div>

      <div className="p-3">
        <TabSwitch
          role="preset-tab"
          activeTab={activePreset}
          className="bg-border-secondary/20 border-none"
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
              className="bg-border-secondary/20 border-none"
              onChange={setPresetType}
              tabs={[
                { label: "Buy", value: OrderType.BUY },
                { label: "Sell", value: OrderType.SELL },
              ]}
            />
          </div>

          <div className="flex flex-col gap-4 px-3 pt-4 pb-2">
            <div className="flex gap-3">
              <div className="flex flex-col gap-2">
                <p className="text-foreground-secondary flex items-center gap-1 text-xs">
                  <Banana size={12} className="stroke-foreground-tertiary" />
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

              <div className="flex flex-col gap-2">
                <p className="text-foreground-secondary flex items-center gap-1 text-xs">
                  <Fuel size={12} className="stroke-foreground-tertiary" />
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
                <p className="text-foreground-secondary flex items-center gap-1 text-xs">
                  <HandCoins size={12} className="stroke-foreground-tertiary" />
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
        </>
      )}
    </>
  )
}

export default PresetSettings
