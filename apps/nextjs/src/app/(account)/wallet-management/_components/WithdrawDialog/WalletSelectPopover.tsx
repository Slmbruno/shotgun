import React, { useState } from "react"
import { Check, ChevronsUpDown } from "lucide-react"

import useWalletDataClient from "~/app/trade/spot/_components/useWalletData"
import Identicon from "~/components/Identicon"
import { Popover, PopoverContent, PopoverTrigger } from "~/components/ui/Popover"

import { Wallet } from "@shotgun/types/account"
import { formatAddress } from "@shotgun/utils/format"

type Props = {
  walletAddress: string
  onSubmit: (wallet: Wallet) => void
}

const WalletSelectPopover = ({ walletAddress, onSubmit }: Props) => {
  const [isOpen, setIsOpen] = useState(false)

  const { spotWallets } = useWalletDataClient()

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger className="grid size-full place-content-center">
        <ChevronsUpDown size={20} />
      </PopoverTrigger>

      <PopoverContent align="end" className="w-[430px]">
        {spotWallets
          ?.filter((wallet) => wallet.address !== walletAddress)
          .map((wallet) => (
            <button
              key={wallet.address}
              className="hover:bg-accent flex w-full items-center justify-between rounded-sm p-2 transition-colors"
              onClick={() => {
                onSubmit(wallet)
                setIsOpen(false)
              }}
            >
              <div className="flex min-w-0 flex-1 items-center gap-2">
                <Identicon string={wallet.address} />

                <div className="min-w-0 text-start">
                  <p className="truncate font-medium">
                    {wallet.wallet_name !== "" ? wallet.wallet_name : formatAddress(wallet.address)}
                  </p>
                  <p className="text-foreground-tertiary">{formatAddress(wallet.address)}</p>
                </div>
              </div>

              {wallet.address === walletAddress && <Check className="stroke-primary" />}
            </button>
          ))}
      </PopoverContent>
    </Popover>
  )
}

export default WalletSelectPopover
