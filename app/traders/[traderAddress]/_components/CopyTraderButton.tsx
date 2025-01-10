import React from "react"
import { DialogClose } from "@radix-ui/react-dialog"
import { ChevronDown, RefreshCcw, Target, Zap } from "lucide-react"

import { Button, Input, TabSwitch } from "~/components/ui"
import { DialogFooter } from "~/components/ui/Dialog"
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "~/components/ui/Sheet"

import { Spot } from "~/app/spot-traders/types"
import { useAccountStore } from "~/stores"
import { TraderStats } from "~/types"

type Props = {
  data?: TraderStats | Spot
  icon?: boolean
}

const CopyTraderButton = ({ data, icon = true }: Props) => {
  const flashBuy = useAccountStore((s) => s.flashBuy)

  if (flashBuy) {
    return (
      <Button size="icon" variant="outline" className="ml-auto">
        <Zap size={16} className="fill-yellow-400 stroke-yellow-400" />
      </Button>
    )
  }

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button className="gap-2" size="sm">
          {icon && <Target className="size-4 shrink-0 stroke-black" />}
          <span className="text-white">COPY TRADER</span>
        </Button>
      </SheetTrigger>
      <SheetContent className="flex flex-col">
        <SheetTitle>Copy Trade</SheetTitle>

        <form className="p-4">
          <p>Copy From</p>
          <div className="mt-1 rounded-md border border-border p-2">{data?.wallet_address}</div>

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

        <DialogFooter className="mt-auto">
          <div className="w-full">
            <div className="mb-4 flex justify-between">
              <p className="text-text-muted">
                Slippage <span className="text-white underline">Auto</span>
              </p>
              <p className="text-text-muted">
                PRIO <span className="text-white underline">0.006</span>
              </p>
              <p className="text-text-muted">
                MEV <span className="text-white underline">OFF</span>
              </p>
            </div>
            <DialogClose asChild>
              <Button className="w-full">Confirm</Button>
            </DialogClose>
            <p className="mt-2 text-text-muted">
              Note: Ensure your account has enough balance for copy trading to run smoothly.
            </p>
          </div>
        </DialogFooter>
      </SheetContent>{" "}
    </Sheet>
  )
}

export default CopyTraderButton
