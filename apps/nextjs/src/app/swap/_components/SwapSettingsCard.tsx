import React, { useMemo, useState } from "react"
import { Info } from "lucide-react"

import { useCurrencyFormatter } from "@shotgun/hooks"
import { useGetRecommendedFeeQuery, useGetTokenQuery } from "@shotgun/hooks/swap"

import { Button, Input, Separator, Switch, TabSwitch } from "~/components/ui"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { useSettingsStore } from "@shotgun/zustand"

import { executionApiBaseUrl } from "~/constants"
import { SOL_ADDRESS } from "./Swap"

const DEFAULT_PRIORITY_FEE = 0.001
const DEFAULT_SLIPPAGE = 0.5
const DEFAULT_BRIE = 0.0

const SwapSettingsCard = ({ onClose }: { solPrice: number; onClose: () => void }) => {
  const [bribe, setBribe] = useState<number | undefined>(DEFAULT_BRIE)
  const [autoFee, setAutoFee] = useState(false)
  const [prioFee, setPrioFee] = useState<number | undefined>(DEFAULT_PRIORITY_FEE)
  const [slippage, setSlippage] = useState<number | undefined>(DEFAULT_SLIPPAGE)
  const [customSlippage, setCustomSlippage] = useState<number | undefined>(undefined)
  const [mevProtection, setMevProtection] = useState(false)
  const [maxAutoFee, setMaxAutoFee] = useState<number | undefined>(undefined)

  const activePreset = useSettingsStore((s) => s.trading.selectedPreset)
  const presets = useSettingsStore((s) => s.trading.presets)

  const { updateTPreset } = useSettingsStore((s) => s.actions)

  const { formatCurrency } = useCurrencyFormatter()

  const { data: solPrice } = useGetTokenQuery(executionApiBaseUrl, SOL_ADDRESS)
  const { data: recommendedFeeData } = useGetRecommendedFeeQuery(executionApiBaseUrl)

  const recommendedFee = useMemo(() => {
    return recommendedFeeData?.recommended_medium_fee
      ? recommendedFeeData.recommended_medium_fee / 10 ** 9
      : 0
  }, [recommendedFeeData])

  const onSave = () => {
    updateTPreset(activePreset, {
      buyPreset: {
        slippage: customSlippage ?? slippage ?? 0,
        prioFee: prioFee ?? 0,
        antiMEV: mevProtection,
        bribe: bribe ?? 0,
        autoFee,
        maxFee: maxAutoFee,
      },
      sellPreset: presets[activePreset].sellPreset,
    })

    onClose()
  }

  return (
    <div className="bg-background border-border from-background/0 to-foreground/[0.04] w-lg overflow-clip rounded-xl border bg-gradient-to-b p-3">
      <div className="">
        <h3 className="text-lg font-semibold">Advanced Settings</h3>
        <p className="text-muted-foreground text-sm">
          You have full control over all settings. Please proceed with caution.
        </p>
      </div>
      <Separator className="my-2" />
      <div className="flex flex-col gap-6 p-4">
        <div className="flex items-center justify-between">
          <div className="text-muted-foreground flex items-center gap-1">
            <p>Slippage Settings</p>
          </div>

          <div className="flex gap-2">
            <TabSwitch
              role="slippageTab"
              activeTab={String(slippage)}
              onChange={(tab) => {
                if (customSlippage) {
                  setCustomSlippage(undefined)
                }

                setSlippage(Number(tab))
              }}
              tabs={[
                { label: `0.5%`, value: "0.5" },
                { label: "1%", value: "1" },
              ]}
            />

            <Input
              className="w-24"
              inputClassname="text-end"
              type="number"
              step="0.01"
              placeholder="0.00"
              value={customSlippage ?? ""}
              suffix="%"
              onChange={(e) => {
                const value = e.target.value === "" ? undefined : Number(e.target.value)

                if (slippage) {
                  setSlippage(undefined)
                }
                if (value === undefined || value <= 100) {
                  setCustomSlippage(value)
                }
              }}
            />
          </div>

          {Number(slippage) > 50 && (
            <div className="text-alert text-xs">
              <p>Your transaction may be frontrun and result in an unfavourable trade.</p>
            </div>
          )}
        </div>

        <div className="flex items-start justify-between">
          <div className="text-muted-foreground flex items-center gap-1">
            <p className="text-destructive">MEV Protection</p>
            <Tooltip>
              <TooltipTrigger>
                <Info className="size-3" />
              </TooltipTrigger>
              <TooltipContent>
                <p>
                  Send your transactions via either Priority Fee, MEVProtection or Both!<br></br>
                </p>
              </TooltipContent>
            </Tooltip>
          </div>

          <div className="flex items-center gap-3">
            <Switch
              disabled
              checked={mevProtection}
              onCheckedChange={(checked) => setMevProtection(checked)}
            />
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <div className="text-muted-foreground flex items-center justify-between gap-1">
            <p>Priority Fee</p>

            <div className="flex items-center gap-2">
              <Switch
                checked={autoFee}
                onCheckedChange={(checked) => {
                  setAutoFee(checked)
                  setPrioFee(checked ? recommendedFee : DEFAULT_PRIORITY_FEE)
                }}
              />
              <p className="text-muted-foreground text-xs">Auto</p>
            </div>
          </div>
          <div className="flex items-center justify-end">
            <div className="text-end">
              <div className="flex items-center gap-2">
                {autoFee && (
                  <Input
                    className="w-52"
                    type="number"
                    placeholder="0.00"
                    inputClassname="text-end"
                    value={maxAutoFee}
                    suffix="SOL"
                    prefix="Max"
                    onChange={(e) => {
                      const value = e.target.value === "" ? undefined : Number(e.target.value)

                      setMaxAutoFee(value)
                    }}
                  />
                )}
                <Input
                  className="w-40"
                  type="number"
                  step="0.001"
                  inputClassname="text-end"
                  placeholder="0.001"
                  value={prioFee}
                  suffix="SOL"
                  disabled={autoFee}
                  onChange={(e) => {
                    const value = e.target.value === "" ? undefined : Number(e.target.value)

                    setPrioFee(value)
                  }}
                />
              </div>

              <p className="text-muted-foreground mt-1 text-xs">
                ≈{formatCurrency(prioFee ? prioFee * (solPrice?.price_data.price ?? 0) : 0)}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="text-muted-foreground flex items-center gap-1">
            <p>Bribe</p>
          </div>

          <div className="text-end">
            <Input
              className="w-40"
              inputClassname="text-end"
              value={bribe}
              suffix="SOL"
              onChange={(e) => setBribe(Number(e.target.value))}
            />
            <p className="text-muted-foreground mt-1 text-xs">
              ≈{formatCurrency(bribe ? bribe * (solPrice?.price_data.price ?? 0) : 0)}
            </p>
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-5">
        <Button variant="outline" className="w-full" onClick={onClose}>
          Reset
        </Button>
        <Button className="w-full" onClick={onSave}>
          Save
        </Button>
      </div>
    </div>
  )
}

export default SwapSettingsCard
