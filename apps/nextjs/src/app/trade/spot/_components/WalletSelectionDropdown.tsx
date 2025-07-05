"use client"

import { useState } from "react"
import { ChevronDown, Star, Wallet } from "lucide-react"

import { useGetUserWalletsQuery } from "@shotgun/hooks/execution"
import usePortfolioBalances from "~/hooks/usePortfolioBalances"

import Identicon from "~/components/Identicon"
import { Checkbox } from "~/components/ui"
import CopyButton from "~/components/ui/CopyButton"
import { Popover, PopoverContent, PopoverTrigger } from "~/components/ui/Popover"

import { cn } from "@shotgun/utils"
import { formatAddress, formatAmount } from "@shotgun/utils/format"
import { useAccountStore } from "@shotgun/zustand"

import { executionApiBaseUrl } from "~/constants"

const WalletSelectionDropdown = ({
  selectedWallets,
  setSelectedWallets,
}: {
  selectedWallets: string[]
  setSelectedWallets: (wallets: string[]) => void
}) => {
  const [isOpen, setIsOpen] = useState(false)

  const profile = useAccountStore((s) => s.profile)
  const primaryWallet = useAccountStore((s) => s.primaryWallet)

  const { data: wallets } = useGetUserWalletsQuery(executionApiBaseUrl)

  const { balancesByWallet } = usePortfolioBalances(wallets?.map((wallet) => wallet.address) ?? [])

  const selectedWalletsBalances = selectedWallets.reduce((acc, wallet) => {
    return acc + (balancesByWallet[wallet]?.solAmount ?? 0)
  }, 0)

  if (!wallets || wallets.length === 0 || !profile) {
    return <></>
  }

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger
        aria-label="Options"
        className="hover:bg-accent flex items-center gap-2 rounded-md px-3 py-2"
      >
        <Wallet size={16} />
        <p className="font-medium">{selectedWallets.length}</p>

        <div className="hidden items-center lg:flex">
          <p className="text-muted-foreground mx-2">·</p>
          <p className="font-medium">
            {formatAmount(selectedWalletsBalances, { precision: 3 })} SOL
          </p>
        </div>
        <ChevronDown className="stroke-muted-foreground size-4 transition-transform duration-200 data-[state=open]:rotate-180" />
      </PopoverTrigger>

      <PopoverContent
        className="ml-[20%] w-72 md:max-w-[300px] lg:ml-0"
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
                "from-primary/[0.02] to-primary/10 bg-gradient-to-r": selectedWallets.includes(
                  entry.address
                ),
              }
            )}
            onClick={() => {
              setSelectedWallets(
                selectedWallets.includes(entry.address)
                  ? selectedWallets.filter((w) => w !== entry.address)
                  : [...selectedWallets, entry.address]
              )
            }}
          >
            <div className="flex items-center gap-2">
              <Checkbox
                checked={selectedWallets.includes(entry.address)}
                onCheckedChange={() =>
                  setSelectedWallets(
                    selectedWallets.includes(entry.address)
                      ? selectedWallets.filter((w) => w !== entry.address)
                      : [...selectedWallets, entry.address]
                  )
                }
              />
              <Identicon size={32} string={entry.address} />

              <div>
                <div className="flex items-center gap-1">
                  <p className="font-medium">
                    {entry.wallet_name !== "" ? entry.wallet_name : formatAddress(entry.address)}
                  </p>
                  {primaryWallet === entry.address && <Star size={12} className="stroke-primary" />}
                </div>

                <div className="flex items-center gap-1">
                  <p className="text-muted-foreground text-xs">{formatAddress(entry.address)}</p>
                  <CopyButton text={entry.address} size={12} />
                </div>
              </div>
            </div>

            <p className="text-muted-foreground text-xs">
              {formatAmount(balancesByWallet[entry.address]?.solAmount ?? 0, { precision: 3 })} SOL
            </p>
          </div>
        ))}
      </PopoverContent>
    </Popover>
  )
}
export default WalletSelectionDropdown
