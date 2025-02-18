import React from "react"

import SwapSettingsDialog from "../../(_qa-testing)/swap/_components/SwapSettingsDialog"
import Swap from "~/app/(_qa-testing)/swap/_components/Swap"
import { Button } from "~/components/ui"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/Dialog"

const BuySellDialog = () => {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline" className="text-white">
          Buy / Sell
        </Button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Swap</DialogTitle>
        </DialogHeader>

        <div className="flex w-full justify-end px-4">
          <SwapSettingsDialog />
        </div>

        <Swap />
      </DialogContent>
    </Dialog>
  )
}

export default BuySellDialog
