import React, { useState } from "react"
import { Info, Settings } from "lucide-react"

import { useCurrencyFormatter } from "@shotgun/hooks"

import { Button, Input, Switch, TabSwitch } from "~/components/ui"
import { buttonVariants } from "~/components/ui/Button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/Dialog"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { useSettingsStore } from "@shotgun/zustand"

const SwapSettingsDialog = ({ tokenPrices }: { tokenPrices: Record<string, number> }) => {
  const [isOpen, setIsOpen] = useState(false)
  const [prioFee, setPrioFee] = useState<number | undefined>(0.001)
  const [slippage, setSlippage] = useState<number | undefined>(0.5)
  const [customSlippage, setCustomSlippage] = useState<number | undefined>(undefined)
  const [mevProtection, setMevProtection] = useState(false)
  const [bribe, setBribe] = useState(0.0)

  const { formatCurrency } = useCurrencyFormatter()

  const { setSwapPreset } = useSettingsStore((s) => s.actions)

  const onSave = () => {
    setSwapPreset({
      slippage: customSlippage ?? slippage ?? 0,
      prioFee: prioFee ?? 0,
      antiMEV: mevProtection,
      bribe,
    })
    setIsOpen(false)
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger className={buttonVariants({ variant: "ghost", size: "icon" })}>
        <Settings className="stroke-muted-foreground size-4" />
      </DialogTrigger>

      <DialogContent width="md">
        <DialogHeader>
          <DialogTitle>Swap Settings</DialogTitle>
          <DialogDescription>
            You have full control over all settings. Please proceed with caution.
          </DialogDescription>
        </DialogHeader>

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
                  { label: "0.5%", value: "0.5" },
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
                sufix="%"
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
              <p>MEV Protection</p>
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
                checked={mevProtection}
                onCheckedChange={(checked) => setMevProtection(checked)}
              />
            </div>
          </div>

          {/* <div className="flex items-center justify-between">
            <div className="text-muted-foreground flex items-center gap-1">
              <p>Fee Type</p>
            </div>

            <TabSwitch
              size="lg"
              className="w-fit"
              activeTab={feeType}
              onChange={(tab) => setFeeType(tab)}
              tabs={[
                // { label: "Max Cap", value: "max" },
                { label: "Exact Fee", value: "exact" },
              ]}
            />
          </div> */}

          <div className="flex items-center justify-between">
            <div className="text-muted-foreground flex items-center gap-1">
              <p>Priority Fee</p>
              <Info className="size-3" />
            </div>

            <div className="text-end">
              <Input
                className="w-32"
                type="number"
                step="0.001"
                inputClassname="text-end"
                placeholder="0.001"
                value={prioFee}
                sufix="SOL"
                onChange={(e) => {
                  const value = e.target.value === "" ? undefined : Number(e.target.value)

                  setPrioFee(value)
                }}
              />
              <p className="text-muted-foreground mt-1 text-xs">
                ≈
                {formatCurrency(
                  prioFee
                    ? prioFee * (tokenPrices.So11111111111111111111111111111111111111112 ?? 0)
                    : 0
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="text-muted-foreground flex items-center gap-1">
              <p>Bribe</p>
            </div>

            <div className="text-end">
              <Input
                className="w-32"
                inputClassname="text-end"
                value={bribe}
                sufix="SOL"
                onChange={(e) => setBribe(Number(e.target.value))}
              />
              <p className="text-muted-foreground mt-1 text-xs">
                ≈
                {formatCurrency(
                  bribe * (tokenPrices.So11111111111111111111111111111111111111112 ?? 0)
                )}
              </p>
            </div>
          </div>
        </div>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Cancel</Button>
          </DialogClose>

          <Button onClick={() => onSave()}>Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default SwapSettingsDialog
