import React from "react"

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
        <Button size="sm" variant="outline" className="text-foreground">
          Buy / Sell
        </Button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle className="hidden" />
        </DialogHeader>

        <Swap />
      </DialogContent>
    </Dialog>
  )
}

export default BuySellDialog
