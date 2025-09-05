"use client"

import { useState } from "react"
import { ChevronDown, Star, Wallet } from "lucide-react"

import Identicon from "~/components/Identicon"
import { Checkbox } from "~/components/ui"
import CopyButton from "~/components/ui/CopyButton"
import { Popover, PopoverContent, PopoverTrigger } from "~/components/ui/Popover"

import { cn } from "@shotgun/utils"
import { formatAddress, formatAmount } from "@shotgun/utils/format"
import { useAccountStore } from "@shotgun/zustand"

import useWalletDataClient from "./useWalletData"

const WalletSelectionDropdown = ({ instant }: { instant?: boolean }) => {
  const [isOpen, setIsOpen] = useState(false)

  const profile = useAccountStore((s) => s.profile)
  const primaryWallet = useAccountStore((s) => s.primaryWallet)

  const { spotWallets } = useWalletDataClient()
  const activeWallets = useAccountStore((s) => s.activeWallets)

  const { balancesByWallet } = useWalletDataClient()

  const { setActiveWallet } = useAccountStore((s) => s.actions)

  // console.log("balancesByWallet", balancesByWallet)
  // console.log("spotWallets", spotWallets)
  // console.log("activeWallets", activeWallets)
  const selectedWalletsBalances = activeWallets.reduce((acc, wallet) => {
    return acc + (balancesByWallet[wallet]?.solAmount ?? 0)
  }, 0)

  if (!spotWallets || spotWallets.length === 0 || !profile) {
    return <></>
  }

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger
        aria-label="Options"
        className={cn(
          "hover:bg-accent flex items-center gap-2 rounded-md",
          instant ? "text-foreground-secondary h-7 p-2 text-xs" : "h-9 px-3 py-2",
          {
            border: instant,
          }
        )}
      >
        <Wallet size={12} />
        <p className="font-medium">{activeWallets.length}</p>

        {!instant && (
          <>
            <div className="hidden items-center whitespace-nowrap lg:flex">
              <p className="text-foreground-tertiary mx-2">·</p>
              <p className="font-medium">
                {formatAmount(selectedWalletsBalances, { precision: 3 })} SOL
              </p>
            </div>
            <ChevronDown className="stroke-foreground-tertiary size-4 transition-transform duration-200 data-[state=open]:rotate-180" />
          </>
        )}
      </PopoverTrigger>

      <PopoverContent
        className="ml-[20%] w-72 md:max-w-[300px] lg:ml-0"
        side="bottom"
        sideOffset={4}
        align="end"
      >
        {spotWallets.map((entry) => (
          <div
            key={entry.address}
            className={cn(
              "hover:bg-accent flex w-full cursor-pointer items-center justify-between p-3",
              {
                "from-primary/[0.02] to-primary/10 bg-gradient-to-r": activeWallets.includes(
                  entry.address
                ),
              }
            )}
            onClick={() => setActiveWallet(entry.address)}
          >
            <div className="flex items-center gap-2">
              <Checkbox checked={activeWallets.includes(entry.address)} />
              <Identicon size={32} string={entry.address} />

              <div>
                <div className="flex items-center gap-1">
                  <p className="font-medium">
                    {entry.wallet_name !== "" ? entry.wallet_name : formatAddress(entry.address)}
                  </p>
                  {primaryWallet === entry.address && <Star size={12} className="stroke-primary" />}
                </div>

                <div className="flex items-center gap-1">
                  <p className="text-foreground-tertiary text-xs">{formatAddress(entry.address)}</p>
                  <CopyButton text={entry.address} size={12} />
                </div>
              </div>
            </div>

            <p className="text-foreground-tertiary text-xs">
              {formatAmount(balancesByWallet[entry.address]?.solAmount ?? 0, { precision: 3 })} SOL
            </p>
          </div>
        ))}
      </PopoverContent>
    </Popover>
  )
}
export default WalletSelectionDropdown
