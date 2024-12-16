import React from "react"
import { DialogClose, DialogTrigger } from "@radix-ui/react-dialog"
import { Target } from "lucide-react"

import { Button } from "~/components/ui"
import { Dialog, DialogContent, DialogFooter, DialogTitle } from "~/components/ui/Dialog"

const CopyTraderButton = () => {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button className="gap-2" size="sm">
          <Target className="size-4 shrink-0 stroke-black" />
          <span className="text-white">COPY TRADER</span>
        </Button>
      </DialogTrigger>

      <DialogContent>
        <DialogTitle>Copy Trader using our TG Bot</DialogTitle>
        <div className="p-4 text-text-secondary">
          <p className="mb-2">Take advantage of the most advanced Copy Trading bot of web3!</p>
          <p>Join Pulsar Trading Bot now!</p>
        </div>

        <DialogFooter>
          <DialogClose asChild>
            <a href="https://t.me/PulsarTradeBot" target="_blank" rel="noopener,noreferer">
              <Button className="gap-2" size="sm">
                <Target className="size-4 shrink-0 stroke-black" />
                <span className="text-white">COPY TRADER</span>
              </Button>
            </a>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default CopyTraderButton
