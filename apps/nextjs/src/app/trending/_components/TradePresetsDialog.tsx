import React, { useMemo, useState } from "react"
import Image from "next/image"
import { Banana, Fuel, HandCoins, Info, Settings, ShieldOff } from "lucide-react"
import {
  TPresetKey,
  TradingPreset,
  TradingPresetSettings,
} from "node_modules/@shotgun/zustand/src/useSettingsStore"

import { useGetRecommendedFeeQuery } from "@shotgun/hooks/swap"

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

import { executionApiBaseUrl } from "~/constants"

// TODO: reuse logic from swap
const TradePresetsDialog = () => {
  const [open, setOpen] = useState(false)
  const [activeTab, setActiveTab] = useState("buy")

  const activePreset = useSettingsStore((s) => s.trading.selectedPreset)
  const presets = useSettingsStore((s) => s.trading.presets)
  const { updateTPreset } = useSettingsStore((s) => s.actions)

  const [selectedPreset, setSelectedPreset] = useState<TPresetKey>(activePreset)
  const [presetStates, setPresetStates] = useState<Record<TPresetKey, TradingPreset>>(presets)

  const { data: recommendedFeeData } = useGetRecommendedFeeQuery(executionApiBaseUrl)

  const recommendedFee = useMemo(() => {
    return recommendedFeeData?.recommended_medium_fee
      ? recommendedFeeData.recommended_medium_fee / 10 ** 9
      : undefined
  }, [recommendedFeeData])

  const currentPreset = presetStates[selectedPreset]

  const handleValueChange = (
    key: keyof TradingPresetSettings,
    value: TradingPresetSettings[keyof TradingPresetSettings]
  ) => {
    setPresetStates((prev) => ({
      ...prev,
      [selectedPreset]: {
        ...prev[selectedPreset],
        [key]: value,
      },
    }))
  }

  const handleSave = () => {
    Object.entries(presetStates).forEach(([key, presetValue]) => {
      updateTPreset(key as TPresetKey, presetValue)
    })
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger className="grid size-[34px] place-content-center">
        <Settings size={16} className="stroke-muted-foreground" />
      </DialogTrigger>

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
            activeTab={activeTab}
            variant="buy-sell"
            onChange={setActiveTab}
            tabs={[
              { label: "Buy", value: "buy" },
              { label: "Sell", value: "sell" },
            ]}
          />

          <div className="flex gap-3">
            <div className="flex flex-col gap-2">
              <p className="text-muted-foreground flex items-center gap-1 text-xs">
                <Fuel size={12} />
                Priority Fee
              </p>
              <Input
                disabled={currentPreset.buyPreset.autoFee}
                type="number"
                suffix={
                  <Image
                    src="/Solana.svg"
                    className="shrink-0"
                    width={16}
                    height={16}
                    alt="Solana"
                  />
                }
                value={
                  currentPreset.buyPreset.autoFee ? recommendedFee : currentPreset.buyPreset.prioFee
                }
                onChange={(e) => handleValueChange("prioFee", Number(e.target.value))}
              />
            </div>

            <div className="flex flex-col gap-2">
              <p className="text-muted-foreground flex items-center gap-1 text-xs">
                <HandCoins size={12} />
                Bribe
              </p>
              <Input
                type="number"
                suffix={<Image src="/Solana.svg" width={16} height={16} alt="Solana" />}
                value={currentPreset.buyPreset.bribe}
                onChange={(e) => handleValueChange("bribe", Number(e.target.value))}
              />
            </div>

            <div className="flex flex-col gap-2">
              <p className="text-muted-foreground flex items-center gap-1 text-xs">
                <Banana size={12} />
                Slippage
              </p>
              <Input
                type="number"
                value={currentPreset.buyPreset.slippage}
                suffix="%"
                onChange={(e) => handleValueChange("slippage", Number(e.target.value))}
              />
            </div>
          </div>

          <div className="flex items-center gap-5">
            <div className="flex items-center gap-2">
              <Checkbox
                checked={currentPreset.buyPreset.autoFee}
                onCheckedChange={(checked) =>
                  handleValueChange("autoFee", checked === "indeterminate" ? false : checked)
                }
              />
              <Label className="whitespace-nowrap">Auto Fee</Label>
            </div>

            <Input
              type="number"
              placeholder="Max Fee"
              disabled={!currentPreset.buyPreset.autoFee}
              value={currentPreset.buyPreset.maxFee}
              suffix={<Image src="/Solana.svg" width={16} height={16} alt="Solana" />}
              onChange={(e) =>
                handleValueChange(
                  "maxFee",
                  e.target.value === "" ? undefined : Number(e.target.value)
                )
              }
            />

            <div className="flex items-center gap-2">
              <p className="text-muted-foreground flex items-center gap-1 whitespace-nowrap">
                <ShieldOff className="size-3 shrink-0" />
                MEV Protection
                <Info className="size-3 shrink-0" />
              </p>

              <Switch
                checked={currentPreset.buyPreset.antiMEV}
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
