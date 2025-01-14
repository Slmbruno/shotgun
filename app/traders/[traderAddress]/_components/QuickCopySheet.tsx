import React from "react"
import { DialogClose } from "@radix-ui/react-dialog"
import { HelpCircle, Zap } from "lucide-react"

import { Button, Input, Switch } from "~/components/ui"
import { DialogFooter } from "~/components/ui/Dialog"
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "~/components/ui/Sheet"

import { Spot } from "~/app/spot-traders/types"
import { useAccountStore } from "~/stores"
import { TraderStats } from "~/types"

type Props = {
  data?: TraderStats | Spot
  icon?: boolean
  children: React.ReactNode
}

const QuickCopySheet = ({ data, children }: Props) => {
  const flashBuy = useAccountStore((s) => s.flashBuy)

  if (flashBuy) {
    return (
      <div className="rounded-md bg-gradient-to-b from-[#60CA8B] to-[#E4B765] p-px">
        <button className="flex w-20 items-center justify-center gap-1 rounded-[5px] border bg-background py-[5px] font-bold text-[#E4B765]">
          <Zap size={16} className="fill-[#E4B765] stroke-[#E4B765]" /> <p>Copy</p>
        </button>
      </div>
    )
  }

  return (
    <Sheet>
      <SheetTrigger asChild>{children}</SheetTrigger>
      <SheetContent className="flex flex-col">
        <SheetTitle className="flex items-center gap-2 bg-white/[0.02] font-bold">
          <Zap size={16} className="fill-[#E4B765] stroke-[#E4B765]" />
          Quick Copy
        </SheetTitle>

        <form className="px-6">
          <div className="space-y-3 py-4">
            <p>Copy From</p>
            <Input value={data?.wallet_address} className="shrink-0" />
            <p className="text-text-muted underline">Import multiple wallets</p>
          </div>

          <div className="space-y-3 py-4">
            <p>Buy Amount</p>
            <Input placeholder="Amount" sufix="SOL" />
            <div className="flex gap-3">
              <Button variant="outline" className="w-full">
                0.01
              </Button>
              <Button variant="outline" className="w-full">
                0.1
              </Button>
              <Button variant="outline" className="w-full">
                0.5
              </Button>
              <Button variant="outline" className="w-full">
                1
              </Button>
            </div>
            <div className="flex justify-between text-text-muted">
              <p>=$0 (0 SOL)</p>
              <p>Bal: (0 SOL)</p>
            </div>
          </div>

          <div className="py-4">
            <p>Take Profit</p>

            <div className="mt-3 space-y-2">
              <Input placeholder="Please enter the Take Profit ratio" sufix="%" />
              <p className="text-[#ABAEB9]">Estimated Profit: --</p>
              <div className="flex items-center gap-1">
                <p className="text-[#ABAEB9]">Trailing Take Profit</p>
                <HelpCircle className="fill-[#5A5C65] stroke-background" />
                <Switch />
              </div>
            </div>
          </div>

          <div className="py-4">
            <p>Stop Loss</p>

            <div className="mt-3 space-y-2">
              <Input placeholder="Please enter the Stop Loss ratio" sufix="%" />
              <p className="text-[#ABAEB9]">Estimated Profit: --</p>
              <div className="flex items-center gap-1">
                <p className="text-[#ABAEB9]">Trailing Take Profit</p>
                <HelpCircle className="fill-[#5A5C65] stroke-background" />
                <Switch />
              </div>
            </div>
          </div>

          <p className="text-[#5A5C65]">{`Note: If not set take-profit or stop-loss, a market order will be placed immediately. If set any one of them, a strategy order will be generated. You can check it on the trading page->[Auto Orders].`}</p>
        </form>

        <DialogFooter className="mt-auto">
          <div className="w-full">
            <div className="mb-4 flex justify-between">
              <p className="text-text-muted">
                Slippage <span className="text-white underline">AUTO</span>
              </p>
              <p className="text-text-muted">
                PRIO <span className="text-white underline">AUTO</span>
              </p>
              <p className="text-text-muted">
                MEV <span className="text-white underline">AUTO</span>
              </p>
            </div>
            <DialogClose asChild>
              <Button className="w-full">Confirm</Button>
            </DialogClose>
          </div>
        </DialogFooter>
      </SheetContent>{" "}
    </Sheet>
  )
}

export default QuickCopySheet
