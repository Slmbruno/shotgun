import React from 'react'

import {
  Dialog,
  DialogTitle,
  DialogHeader,
  DialogContent,
  DialogTrigger,
} from '../../../../components/ui/Dialog'
import ConnectButton from '../../../../components/ConnectButton'

interface Props {
  onClose: () => void
}

const ConnectWalletDialog = ({ onClose }: Props) => {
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
      <DialogTrigger>
        <ConnectButton />
      </DialogTrigger>

      <DialogContent className="!max-w-[1000px]">
        <DialogHeader className="border-b border-border-background">
          <DialogTitle>Connect to Pulsar</DialogTitle>
        </DialogHeader>
        <div className="mb-10">
          <p className="mb-4 text-sm text-text-secondary">Select your Wallet Provider</p>
          <div className="grid grid-cols-2 gap-4">
            {/* {Object.values(walletProviders).map((provider, index) => (
              <Button
                variant="clear"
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
      </DialogContent>
    </Dialog>
  )
}

export default ConnectWalletDialog
