import React, { useState } from "react"
import { ChevronsUpDown } from "lucide-react"

import Identicon from "~/components/Identicon"
import { Popover, PopoverContent, PopoverTrigger } from "~/components/ui/Popover"

import { Wallet } from "@shotgun/types/account"
import { formatAddress } from "@shotgun/utils/format"
import { useAccountStore } from "@shotgun/zustand"

type Props = {
  walletAddress: string
  onSubmit: (wallet: Wallet) => void
}

const WalletSelectPopover = ({ walletAddress, onSubmit }: Props) => {
  const [isOpen, setIsOpen] = useState(false)

  const wallets = useAccountStore((s) => s.wallets)

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger className="grid size-full place-content-center">
        <ChevronsUpDown size={20} />
      </PopoverTrigger>

      <PopoverContent align="end" alignOffset={-12} className="w-[478px]">
        <div className="flex flex-col p-1">
          {wallets
            .filter((wallet) => wallet.address !== walletAddress)
            .map((wallet) => (
              <button
                className="flex items-center justify-between p-2 hover:bg-white/5"
                key={wallet.address}
                onClick={() => {
                  onSubmit(wallet)
                  setIsOpen(false)
                }}
              >
                <div className="flex items-center gap-2">
                  <Identicon string={wallet.address} />

                  <div>
                    <p className="font-medium">
                      {wallet.name !== "" ? wallet.name : formatAddress(wallet.address)}
                    </p>
                    <p className="text-muted-foreground">{formatAddress(wallet.address)}</p>
                  </div>
                </div>

                <p className="text-muted-foreground">0 SOL</p>
              </button>
            ))}
        </div>
      </PopoverContent>
    </Popover>
  )
}

export default WalletSelectPopover
