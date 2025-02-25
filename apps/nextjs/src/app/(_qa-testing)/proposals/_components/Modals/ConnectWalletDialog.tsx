import React from "react"

import ConnectButton from "../../../../../components/ConnectButton"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../../../../../components/ui/Dialog"
import { Button } from "~/components/ui"

interface Props {
  onClose: () => void
  children?: React.ReactNode
}

//TODO: there is a WalletConeectDialog as well
const ConnectWalletDialog = ({ children, onClose }: Props) => {
  return (
    <Dialog onOpenChange={onClose}>
      <DialogTrigger className="w-full" asChild>
        {children ?? <ConnectButton />}
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Connect to Shotgun</DialogTitle>
        </DialogHeader>

        <div className="p-4">
          <div className="mb-10">
            <p className="mb-4 text-sm text-text-secondary">Select your Wallet Provider</p>
            <ConnectButton />
          </div>
          <div>
            <p className="mb-1 mt-auto text-xs font-bold text-muted-foreground">
              Non-Custodial & Secure
            </p>
            <p className="text-xs text-muted-foreground">
              You control your funds and private keys. No cross-associating of wallet addresses.
            </p>
          </div>
        </div>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Cancel</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default ConnectWalletDialog
