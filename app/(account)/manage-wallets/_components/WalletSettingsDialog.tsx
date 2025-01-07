import React from "react"
import { DialogClose } from "@radix-ui/react-dialog"
import { Settings } from "lucide-react"

import { Button, Switch } from "~/components/ui"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/Dialog"

const WalletSettingsDialog = () => {
  return (
    <Dialog>
      <DialogTrigger className="grid place-content-center p-1">
        <Settings />
      </DialogTrigger>

      <DialogContent>
        <DialogHeader className="border-none">
          <DialogTitle>Wallet Settings</DialogTitle>
        </DialogHeader>

        <div className="flex justify-between p-4">
          <p>Notifications</p>
          <Switch defaultChecked />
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
      </DialogContent>
    </Dialog>
  )
}

export default WalletSettingsDialog
