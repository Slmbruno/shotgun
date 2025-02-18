import React, { useState } from "react"
import { Info, Settings } from "lucide-react"

import { Button, Input, Switch, TabSwitch } from "~/components/ui"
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

const SwapSettingsDialog = () => {
  const [feeType, setFeeType] = useState("max")
  const [slippage, setSlippage] = useState("0.5%")

  return (
    <Dialog>
      <DialogTrigger className="p-1">
        <Settings className="size-4 stroke-muted-foreground" />
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Swap Settings</DialogTitle>
          <DialogDescription>
            You have full control over all settings. Please proceed with caution.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-3 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1 text-muted-foreground">
              <p>Slippage Settings</p>
              <Info className="size-3" />
            </div>

            <div className="flex gap-2">
              <TabSwitch
                role="buyTab"
                activeTab={slippage}
                onChange={(tab) => setSlippage(tab)}
                tabs={[
                  { label: "0.5%", value: "0.5%" },
                  { label: "1%", value: "1%" },
                ]}
              />

              <Input className="w-20" value={0} sufix="%" />
            </div>
          </div>

          <div className="flex items-start justify-between">
            <div className="flex items-center gap-1 text-muted-foreground">
              <p>Broadcast Mode</p>
              <Info className="size-3" />
            </div>

            <div className="flex flex-col items-end space-y-3">
              <div className="flex items-center gap-3">
                <p>Priority Fees</p>
                <Switch />
              </div>

              <div className="flex items-center gap-3">
                <p>Jito </p>
                <Switch />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1 text-muted-foreground">
              <p>Fee Type</p>
              <Info className="size-3" />
            </div>

            <TabSwitch
              size="large"
              className="w-fit"
              activeTab={feeType}
              onChange={(tab) => setFeeType(tab)}
              tabs={[
                { label: "Max Cap", value: "max" },
                { label: "Exact Fee", value: "exact" },
              ]}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1 text-muted-foreground">
              <p>Priority Fee</p>
              <Info className="size-3" />
            </div>

            <div className="text-end">
              <Input className="w-32" value={0.001} sufix="SOL" />
              <p className="mt-1 text-xs text-muted-foreground">≈0.24$</p>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1 text-muted-foreground">
              <p>JupiterZ Only</p>
              <Info className="size-3" />
            </div>

            <Switch />
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1 text-muted-foreground">
              <p>Use wSOL</p>
              <Info className="size-3" />
            </div>

            <Switch />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1 text-muted-foreground">
              <p>Use Legacy Transaction</p>
              <Info className="size-3" />
            </div>

            <Switch />
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1 text-muted-foreground">
              <p>AMM Exclusion</p>
              <Info className="size-3" />
            </div>

            <Switch />
          </div>
          <p className="text-muted-foreground">No amms are being excluded</p>
        </div>

        <DialogFooter className="">
          <DialogClose>
            <Button variant="outline">Cancel</Button>
          </DialogClose>

          <DialogClose>
            <Button>Save</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default SwapSettingsDialog
