import React from "react"
import { ChevronDown, RefreshCcw, Settings, Zap } from "lucide-react"

import { Button, Input, TabSwitch } from "~/components/ui"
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
            aria-label="QR code"
          >
            <Settings size={16} className="shrink-0 stroke-white" />
          </Button>
        </DialogTrigger>
      </div>

      <DialogContent className="!max-w-[1000px]">
        <DialogHeader>
          <DialogTitle>Flash Buy Settings</DialogTitle>
        </DialogHeader>

        <form className="p-4">
          <TabSwitch
            activeTab="max"
            className="mb-4 mt-8"
            onChange={() => {}}
            tabs={[
              { label: "Max Buy Amount", value: "max" },
              { label: "Fixed Buy Amount", value: "fixed" },
            ]}
          />
          <Input placeholder="Amount" sufix="SOL" />
          <div className="mt-2 flex justify-between text-text-muted">
            <p>=$0 (0 SOL)</p>
            <p>Bal: (0 SOL)</p>
          </div>

          <div className="mt-8">
            <p className="mb-4 text-base font-bold">Sell Method</p>
            <div className="grid grid-cols-2 gap-4">
              <Button variant="outline" className="w-full">
                Auto Sells
              </Button>
              <Button variant="outline" className="w-full">
                Not Sells
              </Button>
              <Button variant="outline" className="w-full">
                Customize TP & SL
              </Button>
            </div>
          </div>

          <div className="mt-6 flex justify-between">
            <p className="flex gap-1">
              Advanced Settings{" "}
              <span className="flex items-center text-green-300">
                Open <ChevronDown size={12} />
              </span>
            </p>
            <button className="flex items-center gap-1 text-text-muted">
              <RefreshCcw size={16} />
              Clear
            </button>
          </div>
        </form>

        <DialogFooter>
          <DialogClose>
            <Button variant="outline">Cancel / Discard</Button>
            <Button>Save</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default FlashBuyDialog
