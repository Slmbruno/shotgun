"use client"

import { useState } from "react"
import Image from "next/image"
import { ChevronDown, Wallet } from "lucide-react"

import useWalletDataClient from "~/app/trade/spot/_components/useWalletData"
import Identicon from "~/components/Identicon"
import { Checkbox } from "~/components/ui"
import CopyButton from "~/components/ui/CopyButton"
import { Popover, PopoverContent, PopoverTrigger } from "~/components/ui/Popover"

import { cn } from "@shotgun/utils"
import { formatAddress, formatAmount } from "@shotgun/utils/format"

const WalletMultiSelectDropdown = ({
  wallets,
  selectedWallets,
  setSelectedWallets,
}: {
  wallets: string[]
  selectedWallets: string[]
  setSelectedWallets: (wallets: string[]) => void
}) => {
  const [isOpen, setIsOpen] = useState(false)

  const { spotWallets, balancesByWallet } = useWalletDataClient()

  if (spotWallets.length === 0) return null

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger
        aria-label="Options"
        className="bg-background border-input hover:bg-accent flex items-center gap-2 rounded-md border px-3 py-2"
      >
        <Wallet className="stroke-muted-foreground size-3" />
        {selectedWallets.length}
        <ChevronDown className="stroke-muted-foreground size-4 transition-transform duration-200 data-[state=open]:rotate-180" />
      </PopoverTrigger>

      <PopoverContent
        className="ml-[20%] w-72 md:max-w-[280px] lg:ml-0"
        side="bottom"
        sideOffset={4}
        align="end"
      >
        {wallets.map((entry) => (
          <div key={entry} className={cn("flex w-full items-center justify-between px-4 py-3")}>
            <div className="flex items-center">
              <Checkbox
                checked={selectedWallets.includes(entry)}
                disabled={selectedWallets.length === 1 && selectedWallets.includes(entry)}
                onCheckedChange={(v) => {
                  if (v) {
                    setSelectedWallets([...selectedWallets, entry])
                  } else {
                    // Prevent removing the last selected wallet
                    const newSelection = selectedWallets.filter((w) => w !== entry)

                    if (newSelection.length > 0) {
                      setSelectedWallets(newSelection)
                    }
                  }
                }}
                title={
                  selectedWallets.length === 1 && selectedWallets.includes(entry)
                    ? "At least one wallet must be selected"
                    : undefined
                }
              />

              <Identicon size={32} string={entry} className="mr-2.5 ml-4" />

              <div>
                <div className="flex items-center gap-1">
                  <p className="font-medium">
                    {spotWallets.find((w) => w.address === entry)?.wallet_name ??
                      formatAddress(entry)}
                  </p>
                </div>

                <div className="flex items-center gap-1">
                  <p className="text-muted-foreground text-xs">{formatAddress(entry)}</p>
                  <CopyButton text={entry} size={12} />
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <Image src="/Solana.svg" alt="SOL" width={12} height={12} />
              <p className="text-muted-foreground text-xs">
                {formatAmount(balancesByWallet[entry]?.solAmount ?? 0, { precision: 2 })} SOL
              </p>
            </div>
          </div>
        ))}
      </PopoverContent>
    </Popover>
  )
}
export default WalletMultiSelectDropdown
