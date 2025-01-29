import React from "react"
import { Settings } from "lucide-react"

import { Button, Input } from "~/components/ui"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/Dialog"

const SwapSettingsDialog = () => {
  return (
    <Dialog>
      <DialogTrigger>
        <button>
          <Settings />
        </button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Manage Swap Settings</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-3 p-4">
          <div className="flex items-center justify-between">
            <p>Slippage</p>
            <Input className="w-32" value={1} sufix="%" />
          </div>
          <div className="flex items-center justify-between">
            <p>Tx Fees</p>
            <div className="text-end">
              <Input className="w-32" value={0.001} sufix="SOL" />
              <p className="mt-1 text-xs text-text-secondary">$0.24$</p>
            </div>
          </div>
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
