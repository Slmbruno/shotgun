import React, { useState } from "react"
import { Check, ChevronsUpDown } from "lucide-react"

import { useGetUserWalletsQuery } from "@shotgun/hooks/execution"

import Identicon from "~/components/Identicon"
import { Popover, PopoverContent, PopoverTrigger } from "~/components/ui/Popover"

import { Wallet } from "@shotgun/types/account"
import { ChainKeys } from "@shotgun/types/chains"
import { formatAddress } from "@shotgun/utils/format"

import { executionApiBaseUrl } from "~/constants"

type Props = {
  walletAddress: string
  onSubmit: (wallet: Wallet) => void
}

const WalletSelectPopover = ({ walletAddress, onSubmit }: Props) => {
  const [isOpen, setIsOpen] = useState(false)

  const { data: wallets } = useGetUserWalletsQuery(executionApiBaseUrl)

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger className="grid size-full place-content-center">
        <ChevronsUpDown size={20} />
      </PopoverTrigger>

      <PopoverContent align="end" className="w-[430px]">
        {wallets
          ?.filter(
            (wallet) => wallet.address !== walletAddress && wallet.chain === ChainKeys.SOLANA
          )
          .map((wallet) => (
            <button
              key={wallet.address}
              className="hover:bg-accent flex w-full items-center justify-between rounded-sm p-2 transition-colors"
              onClick={() => {
                onSubmit(wallet)
                setIsOpen(false)
              }}
            >
              <div className="flex items-center gap-2">
                <Identicon string={wallet.address} />

                <div className="text-start">
                  <p className="font-medium">
                    {wallet.wallet_name !== "" ? wallet.wallet_name : formatAddress(wallet.address)}
                  </p>
                  <p className="text-muted-foreground">{formatAddress(wallet.address)}</p>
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
