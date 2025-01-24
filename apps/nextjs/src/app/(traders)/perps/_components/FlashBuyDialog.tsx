import React from "react"
import { Settings, Zap } from "lucide-react"

import CopyTradeForm from "../[address]/_components/CopyTradeForm"
import { Button } from "~/components/ui"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/Dialog"

import { cn } from "@shotgun/utils"

import { useAccountStore } from "~/stores"

const FlashBuyDialog = () => {
  const flashBuy = useAccountStore((s) => s.flashBuy)
  const { toggleFlashBuy } = useAccountStore((s) => s.actions)

  return (
    <Dialog>
      <div className="inline-flex -space-x-px divide-x divide-white/5 rounded-lg rtl:space-x-reverse">
        <Button
          size="sm"
          variant="ghost"
          onClick={toggleFlashBuy}
          className={cn(
            "flex gap-2 rounded-none shadow-none first:rounded-s-lg last:rounded-e-lg focus-visible:z-10",
            flashBuy ? "bg-[#E4B765]/5 text-[#E4B765]" : "!bg-white/[0.02] hover:!bg-white/[0.04]"
          )}
        >
          <Zap size={16} className={cn("stroke-[#E4B765]", { "fill-[#E4B765]": flashBuy })} />
          Quick Copy
        </Button>

        <DialogTrigger asChild>
          <Button
            variant="ghost"
            className={cn(
              "size-8 rounded-none shadow-none first:rounded-s-lg last:rounded-e-lg focus-visible:z-10",
              flashBuy ? "bg-[#E4B765]/5 text-[#E4B765]" : "!bg-white/[0.02] hover:!bg-white/[0.04]"
            )}
          >
            <Settings size={16} className="shrink-0 stroke-white" />
          </Button>
        </DialogTrigger>
      </div>

      <DialogContent className="!max-w-[1000px]">
        <DialogHeader>
          <DialogTitle>Flash Buy Settings</DialogTitle>
        </DialogHeader>

        <CopyTradeForm />

        <DialogFooter>
          <DialogClose className="flex gap-2">
            <Button variant="outline">Cancel / Discard</Button>
            <Button>Save</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default FlashBuyDialog
