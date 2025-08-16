"use client"

import { useState } from "react"
import { ChevronDown, Wallet } from "lucide-react"

import useWalletDataClient from "~/app/trade/spot/_components/useWalletData"
import Identicon from "~/components/Identicon"
import CopyButton from "~/components/ui/CopyButton"
import { Popover, PopoverContent, PopoverTrigger } from "~/components/ui/Popover"

import { cn } from "@shotgun/utils"
import { formatAddress, formatAmount } from "@shotgun/utils/format"
import { useAccountStore } from "@shotgun/zustand"

const WalletSelectDropdown = ({
  wallet,
  setSelectedWallet,
}: {
  wallet: string
  setSelectedWallet: (wallet: string) => void
}) => {
  const [isOpen, setIsOpen] = useState(false)

  const profile = useAccountStore((s) => s.profile)

  const { spotWallets, balancesByWallet } = useWalletDataClient()

  if (!spotWallets || spotWallets.length === 0 || !profile) {
    return <></>
  }

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger
        aria-label="Options"
        className="bg-background border-input hover:bg-accent flex max-w-44 items-center gap-2 rounded-md border px-3 py-2"
      >
        <Wallet className="stroke-foreground-tertiary size-3 flex-shrink-0" />
        <p className="truncate text-xs font-medium">
          {spotWallets.find((w) => w.address === wallet)?.wallet_name ?? formatAddress(wallet)}
        </p>
        <ChevronDown className="stroke-foreground-tertiary size-4 flex-shrink-0 transition-transform duration-200 data-[state=open]:rotate-180" />
      </PopoverTrigger>

      <PopoverContent
        className="ml-[20%] w-72 md:max-w-[280px] lg:ml-0"
        side="bottom"
        sideOffset={4}
        align="end"
      >
        {spotWallets.map((entry) => (
          <div
            key={entry.address}
            className={cn(
              "hover:bg-accent flex w-full cursor-pointer items-center justify-between gap-1 p-3",
              {
                "from-primary/[0.02] to-primary/10 bg-gradient-to-r": wallet === entry.address,
              }
            )}
            onClick={() => {
              setSelectedWallet(entry.address)
              setIsOpen(false)
            }}
          >
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <Identicon size={32} string={entry.address} />

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1">
                  <p className="truncate font-medium">
                    {entry.wallet_name !== "" ? entry.wallet_name : formatAddress(entry.address)}
                  </p>
                </div>

                <div className="flex items-center gap-1">
                  <p className="text-foreground-tertiary truncate text-xs">
                    {formatAddress(entry.address)}
                  </p>
                  <CopyButton text={entry.address} size={12} />
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <p className="text-foreground-tertiary text-xs">
                {formatAmount(balancesByWallet[entry.address]?.solAmount ?? 0, {
                  precision: 3,
                })}{" "}
                SOL
              </p>
            </div>
          </div>
        ))}
      </PopoverContent>
    </Popover>
  )
}
export default WalletSelectDropdown
