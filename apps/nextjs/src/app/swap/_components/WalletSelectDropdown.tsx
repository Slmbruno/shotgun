"use client"

import { useState } from "react"
import { ChevronDown, Wallet } from "lucide-react"

import { useGetUserWalletsQuery } from "@shotgun/hooks/execution"

import Identicon from "~/components/Identicon"
import { Checkbox } from "~/components/ui"
import CopyButton from "~/components/ui/CopyButton"
import { Popover, PopoverContent, PopoverTrigger } from "~/components/ui/Popover"

import { cn } from "@shotgun/utils"
import { formatAddress } from "@shotgun/utils/format"
import { useAccountStore } from "@shotgun/zustand"

import { apiBaseUrl } from "~/constants"

const WalletSelectDropdown = ({
  wallet,
  setSelectedWallet,
}: {
  wallet: string
  setSelectedWallet: (wallet: string) => void
}) => {
  const [isOpen, setIsOpen] = useState(false)

  const profile = useAccountStore((s) => s.profile)

  const { data: wallets } = useGetUserWalletsQuery(apiBaseUrl)

  if (!wallets || wallets.length === 0 || !profile) {
    return <></>
  }

  return (
    <div className="border-input bg-background/[0.01] divide-input inline-flex h-9 -space-x-px rounded-lg lg:divide-x lg:border lg:shadow-xs rtl:space-x-reverse">
      <div className="flex items-center gap-2 rounded-none px-4 whitespace-nowrap shadow-none first:rounded-s-lg last:rounded-e-lg focus-visible:z-10">
        <Wallet className="stroke-muted-foreground size-4" />
        {formatAddress(wallet)}
      </div>

      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger
          aria-label="Options"
          className="grid place-content-center rounded-none shadow-none first:rounded-s-lg last:rounded-e-lg hover:bg-white/[0.02] focus-visible:z-10 lg:size-[34px]"
        >
          <ChevronDown size={16} strokeWidth={2} aria-hidden="true" />
        </PopoverTrigger>

        <PopoverContent
          className="ml-[20%] w-72 md:max-w-xs lg:ml-0"
          side="bottom"
          sideOffset={4}
          align="end"
        >
          {wallets.map((entry) => (
            <div
              key={entry.address}
              className={cn(
                "hover:bg-accent flex w-full cursor-pointer items-center justify-between px-4 py-3",
                {
                  "from-primary/10 to-background/0 bg-gradient-to-r": wallet === entry.address,
                }
              )}
              onClick={() => {
                setSelectedWallet(entry.address)
                setIsOpen(false)
              }}
            >
              <div className="flex items-center gap-2">
                <Checkbox checked={wallet === entry.address} />

                <Identicon size={32} string={entry.address} />

                <div>
                  <div className="flex items-center gap-1">
                    <p className="font-medium">
                      {entry.wallet_name !== "" ? entry.wallet_name : formatAddress(entry.address)}
                    </p>
                  </div>

                  <div className="flex items-center gap-1">
                    <p className="text-muted-foreground text-xs">{formatAddress(entry.address)}</p>
                    <CopyButton text={entry.address} size={12} />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </PopoverContent>
      </Popover>
    </div>
  )
}
export default WalletSelectDropdown
