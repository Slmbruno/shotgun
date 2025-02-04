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
  // const handleConnect = (provider: WalletProvider) => {
  //   if (!provider.isInstalled()) {
  //     window.open(provider.url, '_blank', 'noopener,noreferrer')
  //     return
  //   }

  //   provider.connect()
  //   onClose()
  // }

  return (
    <Dialog onOpenChange={onClose}>
      <DialogTrigger className="w-full">{children ?? <ConnectButton />}</DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Connect to Shotgun</DialogTitle>
        </DialogHeader>
        <div className="p-4">
          <div className="mb-10">
            <p className="mb-4 text-sm text-text-secondary">Select your Wallet Provider</p>
            <div className="grid grid-cols-2 gap-4">
              <ConnectButton />
              {/* {Object.values(walletProviders).map((provider, index) => (
              <Button
                variant="outline"
                key={index}
                className="flex items-center justify-center gap-2 rounded-xl border border-border px-4 py-3 hover:bg-hover-secondary"
                onClick={() => handleConnect(provider)}
              >
                {provider.logo}
                <p className="text-text">
                  {!provider.isInstalled() ? `Install ${provider.name}` : provider.name}
                </p>
              </Button>
            ))} */}
            </div>
          </div>
          <div>
            <p className="mb-1 mt-auto text-xs font-bold text-text-muted">Non-Custodial & Secure</p>
            <p className="text-xs text-text-muted">
              You control your funds and private keys. No cross-associating of wallet addresses.
            </p>
          </div>
        </div>
        <DialogFooter>
          <DialogClose>
            <Button variant="outline">Cancel</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default ConnectWalletDialog
