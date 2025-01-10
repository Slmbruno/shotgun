import React from "react"
import { DialogClose } from "@radix-ui/react-dialog"
import { ChevronDown, RefreshCcw, Settings } from "lucide-react"

import { Button, Input, Switch, TabSwitch } from "~/components/ui"
import { DialogFooter, DialogHeader, DialogTitle } from "~/components/ui/Dialog"
import { Sheet, SheetContent, SheetTrigger } from "~/components/ui/Sheet"

const WalletSettingsSheet = () => {
  return (
    <Sheet>
      <SheetTrigger className="grid place-content-center p-1">
        <Settings size={16} className="stroke-white/30 group-hover:stroke-text" />
      </SheetTrigger>

      <SheetContent className="h-[92%] lg:h-full">
        <DialogHeader className="border-none">
          <DialogTitle>Wallet Settings</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-2 p-4">
          <div className="flex justify-between">
            <p>Notifications</p>
            <Switch defaultChecked />
          </div>
          <div className="flex justify-between">
            <p>Anit-MEV</p>
            <Switch defaultChecked />
          </div>
          <div className="flex justify-between">
            <p>Price Impact Limit:</p>
            <Input value="10%" />
          </div>
          <div className="flex justify-between">
            <p>Slippage</p>
            <Input value="5%" />
          </div>

          <Button variant="outline">Gas Settings</Button>
        </div>

        <div className="flex flex-col gap-2 border-t border-white/10 p-4">
          <p className="mb-4 text-base">Copy Trade Settings</p>

          <TabSwitch
            activeTab="max"
            className="mb-4 w-fit"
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
        </div>

        <div className="flex justify-between p-4">
          <Button variant="outline">Preset Settings</Button>
        </div>

        <DialogFooter className="border-none">
          <DialogClose asChild>
            <Button className="w-full" variant="outline">
              Cancel
            </Button>
          </DialogClose>

          <DialogClose asChild>
            <Button className="w-full">Save</Button>
          </DialogClose>
        </DialogFooter>
      </SheetContent>
    </Sheet>
  )
}

export default WalletSettingsSheet
