"use client"

import { useState } from "react"
import { ChevronDown, Wallet } from "lucide-react"

import { useGetUserWalletsQuery } from "@shotgun/hooks/execution"

import Identicon from "~/components/Identicon"
import CopyButton from "~/components/ui/CopyButton"
import { Popover, PopoverContent, PopoverTrigger } from "~/components/ui/Popover"

import { cn } from "@shotgun/utils"
import { formatAddress } from "@shotgun/utils/format"
import { useAccountStore } from "@shotgun/zustand"

import { executionApiBaseUrl } from "~/constants"

const WalletSelectDropdown = ({
  wallet,
  setSelectedWallet,
}: {
  wallet: string
  setSelectedWallet: (wallet: string) => void
}) => {
  const [isOpen, setIsOpen] = useState(false)

  const profile = useAccountStore((s) => s.profile)

  const { data: wallets } = useGetUserWalletsQuery(executionApiBaseUrl)

  if (!wallets || wallets.length === 0 || !profile) {
    return <></>
  }

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger
        aria-label="Options"
        className="bg-background border-input hover:bg-accent flex items-center gap-2 rounded-md border px-3 py-2"
      >
        <Wallet className="stroke-muted-foreground size-3" />
        <p className="text-xs font-medium">
          {wallets.find((w) => w.address === wallet)?.wallet_name ?? formatAddress(wallet)}
        </p>
        <ChevronDown className="stroke-muted-foreground size-4 transition-transform duration-200 data-[state=open]:rotate-180" />
      </PopoverTrigger>

      <PopoverContent
        className="ml-[20%] w-72 md:max-w-[280px] lg:ml-0"
        side="bottom"
        sideOffset={4}
        align="end"
      >
        {wallets.map((entry) => (
          <div
            key={entry.address}
            className={cn(
              "hover:bg-accent flex w-full cursor-pointer items-center justify-between p-3",
              {
                "from-primary/[0.02] to-primary/10 bg-gradient-to-r": wallet === entry.address,
              }
            )}
            onClick={() => {
              setSelectedWallet(entry.address)
              setIsOpen(false)
            }}
          >
            <div className="flex items-center gap-2">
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
  )
}
export default WalletSelectDropdown
