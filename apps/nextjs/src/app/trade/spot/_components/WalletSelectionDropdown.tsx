"use client"

import { useEffect } from "react"
import Link from "next/link"
import { ChevronDown, Wallet } from "lucide-react"

import { useGetUserWalletsQuery } from "@shotgun/hooks/execution"
import usePortfolioBalances from "~/hooks/usePortfolioBalances"

import { Separator } from "~/components/ui"
import { buttonVariants } from "~/components/ui/Button"
import { Popover, PopoverContent, PopoverTrigger } from "~/components/ui/Popover"
import WalletDropdownRow from "~/components/WalletDropdownRow"

import { cn } from "@shotgun/utils"
import { formatAmount } from "@shotgun/utils/format"
import { useAccountStore } from "@shotgun/zustand"

import { executionApiBaseUrl } from "~/constants"

//TODO : this is a copy of WalletsDropdown, we should refactor it
const WalletSelectionDropdown = () => {
  const profile = useAccountStore((s) => s.profile)
  const activeWallets = useAccountStore((s) => s.activeWallets)
  const primaryWallet = useAccountStore((s) => s.primaryWallet)
  const { setPrimaryWallet, setActiveWallet } = useAccountStore((s) => s.actions)

  const { data: wallets } = useGetUserWalletsQuery(executionApiBaseUrl)

  const { totalSolAmount } = usePortfolioBalances(wallets?.map((wallet) => wallet.address) ?? [])

  // TODO: this is a hack to set the primary wallet and active wallet when the user has no wallets
  useEffect(() => {
    if (!wallets || wallets.length === 0) return

    if (activeWallets.length === 0) {
      setActiveWallet(wallets[0]?.address ?? "")
    }

    if (!primaryWallet) {
      setPrimaryWallet(wallets[0]?.address ?? "")
    }
  }, [wallets, primaryWallet, setPrimaryWallet, activeWallets.length, setActiveWallet])

  if (!wallets || wallets.length === 0 || !profile) {
    return <></>
  }

  return (
    <Popover>
      <PopoverTrigger aria-label="Options" className="flex items-center gap-2 px-4 py-1">
        <div className="flex items-center gap-1 text-xs">
          <Wallet className="stroke-muted-foreground size-3" />
          <p className="text-muted-foreground font-medium">{wallets.length}</p>
        </div>

        <p className="font-semibold">{formatAmount(totalSolAmount, { precision: 3 })} SOL</p>

        <ChevronDown size={16} strokeWidth={2} aria-hidden="true" />
      </PopoverTrigger>

      <PopoverContent
        className="ml-[20%] w-72 md:max-w-xs lg:ml-0"
        side="bottom"
        sideOffset={4}
        align="end"
      >
        <div className="flex items-center justify-between py-1 pr-1 pl-3">
          <p>Trading Wallets</p>

          <Link
            href="/wallet-management"
            className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "text-primary!")}
          >
            Manage
          </Link>
        </div>

        <Separator />

        <div>
          {wallets.map((wallet) => (
            <WalletDropdownRow key={wallet.id} wallet={wallet} />
          ))}
        </div>
      </PopoverContent>
    </Popover>
  )
}
export default WalletSelectionDropdown
