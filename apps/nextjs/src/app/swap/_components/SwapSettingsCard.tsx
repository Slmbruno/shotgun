import React, { useMemo, useState } from "react"
import { Info } from "lucide-react"

import { useCurrencyFormatter } from "@shotgun/hooks"
import { useGetRecommendedBribeQuery, useGetRecommendedFeeQuery } from "@shotgun/hooks/swap"

import { parseInputValue } from "~/app/trade/spot/_components/BuySellWidget/utils"
import { Button, Input, Separator, Switch, TabSwitch } from "~/components/ui"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { WSOL_ADDRESS } from "@shotgun/types/solana"
import { useSettingsStore } from "@shotgun/zustand"
import { TradingPresetSettings } from "@shotgun/zustand/useSettingsStore"

import useSpotTradingStore from "~/app/trade/spot/useSpotTradingStore"
import { executionApiBaseUrl } from "~/constants"
import { useIsDesktop } from "~/context/ScreenWidthProvider"

const SwapSettingsCard = ({ onClose }: { solPrice: number; onClose: () => void }) => {
  const swapPreset = useSettingsStore((s) => s.swap)

  const [customSlippage, setCustomSlippage] = useState<string>("")

  const [preset, setPreset] = useState<TradingPresetSettings>(swapPreset)
  const { antiMEV, autoFee, bribe, maxFee, prioFee, slippage } = preset

  const watchlist = useSpotTradingStore((s) => s.watchlist)

  const solPrice = useMemo(() => watchlist[WSOL_ADDRESS]?.price ?? 0, [watchlist])

  const { updateSwapPreset } = useSettingsStore((s) => s.actions)

  const { formatCurrency } = useCurrencyFormatter()

  const { data: recommendedFee } = useGetRecommendedFeeQuery(executionApiBaseUrl)
  const { data: recommendedBribe } = useGetRecommendedBribeQuery(executionApiBaseUrl)

  const isDesktop = useIsDesktop()

  const onSave = () => {
    updateSwapPreset({
      slippage: customSlippage ? customSlippage : slippage,
      prioFee: prioFee,
      antiMEV: antiMEV,
      bribe: bribe,
      autoFee,
      maxFee: maxFee,
    })

    onClose()
  }
  const Wrapper = ({ children }: { children: React.ReactNode }) => {
    if (isDesktop) {
      return (
        <div className="bg-background from-background/0 to-foreground/[0.04] w-full overflow-clip rounded-xl border bg-gradient-to-b p-3 lg:w-lg">
          {children}
        </div>
      )
    }
    return <>{children}</>
  }

  return (
    <Wrapper>
      <div className="mt-4 lg:mt-0">
        <h3 className="text-lg font-semibold">Advanced Settings</h3>
        <p className="text-foreground-tertiary text-sm">
          You have full control over all settings. Please proceed with caution.
        </p>
      </div>

      <Separator className="my-2" />

      <div className="flex flex-col gap-6 p-4">
        <div className="flex items-center justify-between">
          <div className="text-foreground-tertiary flex items-center gap-1">
            <p>Slippage</p>
          </div>

          <div className="flex gap-2">
            <TabSwitch
              role="slippageTab"
              activeTab={String(slippage)}
              onChange={(tab) => {
                if (customSlippage) {
                  setCustomSlippage("")
                }

                setPreset({ ...preset, slippage: tab })
              }}
              tabs={[
                { label: `5%`, value: "5" },
                { label: "10%", value: "10" },
              ]}
            />

            <Input
              className="w-24"
              inputClassname="text-end"
              type="text"
              placeholder="0.0"
              value={customSlippage}
              suffix="%"
              onChange={(e) => {
                if (slippage) setPreset({ ...preset, slippage: "" })

                if (!e.target.value || Number(e.target.value) <= 100) {
                  setCustomSlippage(parseInputValue(e.target.value))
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
          <div className="text-foreground-tertiary flex items-center gap-1">
            <p className="text-foreground-tertiary">MEV Protection</p>
            <Tooltip>
              <TooltipTrigger>
                <Info className="size-3" />
              </TooltipTrigger>
              <TooltipContent>
                <p>
                  Send your transactions via either Priority Fee, antiMEV or Both!<br></br>
                </p>
              </TooltipContent>
            </Tooltip>
          </div>

          <div className="flex items-center gap-3">
            <Switch
              checked={antiMEV}
              onCheckedChange={(checked) => setPreset({ ...preset, antiMEV: checked })}
            />
          </div>
        </div>

        <Separator />

        <div className="flex flex-col gap-3">
          <div className="text-foreground-tertiary flex items-center justify-between gap-1">
            <div className="flex items-center gap-3">
              <p className="text-foreground">Fees</p>

              <div className="flex items-center gap-2">
                <Switch
                  checked={autoFee}
                  onCheckedChange={(checked) => {
                    setPreset({
                      ...preset,
                      autoFee: checked,
                      prioFee: checked ? (recommendedFee?.optimal.toString() ?? "") : "0.001",
                      bribe: checked ? (recommendedBribe?.medium.toString() ?? "") : "0.0",
                    })
                  }}
                />
                <p className="text-foreground-tertiary text-xs">{autoFee ? "Auto" : "Manual"}</p>
              </div>
            </div>

            {autoFee && (
              <Input
                className="w-52"
                type="text"
                placeholder="0.00"
                inputClassname="text-end"
                value={maxFee}
                suffix="SOL"
                prefix="Max Fee"
                onChange={(e) => setPreset({ ...preset, maxFee: parseInputValue(e.target.value) })}
              />
            )}
          </div>

          <div className="flex items-center justify-between">
            <div className="text-foreground-tertiary flex items-center gap-1">
              <p>Priority</p>
            </div>
            <div className="text-end">
              <div className="flex items-center gap-2">
                <Input
                  className="w-40"
                  type="text"
                  inputClassname="text-end"
                  placeholder="0.001"
                  value={prioFee}
                  suffix="SOL"
                  disabled={autoFee}
                  onChange={(e) =>
                    setPreset({ ...preset, prioFee: parseInputValue(e.target.value) })
                  }
                />
              </div>
              <p className="text-foreground-tertiary mt-1 text-xs">
                ≈{formatCurrency(prioFee ? Number(prioFee) * solPrice : 0)}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="text-foreground-tertiary flex items-center gap-1">
            <p>Bribe</p>
          </div>

          <div className="text-end">
            <Input
              className="w-40"
              inputClassname="text-end"
              value={bribe}
              disabled={autoFee}
              suffix="SOL"
              onChange={(e) => setPreset({ ...preset, bribe: parseInputValue(e.target.value) })}
            />
            <p className="text-foreground-tertiary mt-1 text-xs">
              ≈{formatCurrency(bribe ? Number(bribe) * solPrice : 0)}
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
    </Wrapper>
  )
}

export default SwapSettingsCard
