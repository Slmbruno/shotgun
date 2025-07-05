"use client"

import { useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ChevronDown, Wallet } from "lucide-react"

import { useGetUserWalletsQuery } from "@shotgun/hooks/execution"
import usePortfolioBalances from "~/hooks/usePortfolioBalances"

import { cn } from "@shotgun/utils"
import { formatAmount } from "@shotgun/utils/format"
import { useAccountStore } from "@shotgun/zustand"

import { executionApiBaseUrl } from "~/constants"
import { Separator } from "./ui"
import { buttonVariants } from "./ui/Button"
import { Popover, PopoverContent, PopoverTrigger } from "./ui/Popover"
import WalletDropdownRow from "./WalletDropdownRow"

const WalletsDropdown = () => {
  const router = useRouter()

  const profile = useAccountStore((s) => s.profile)
  const activeWallets = useAccountStore((s) => s.activeWallets)
  const primaryWallet = useAccountStore((s) => s.primaryWallet)
  const { setPrimaryWallet, setActiveWallet } = useAccountStore((s) => s.actions)

  const { data: wallets } = useGetUserWalletsQuery(executionApiBaseUrl)

  const { totalWalletBalances } = usePortfolioBalances(
    wallets?.map((wallet) => wallet.address) ?? []
  )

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
    <div className="border-input bg-background/[0.01] divide-input inline-flex h-9 -space-x-px rounded-lg lg:divide-x lg:border lg:shadow-xs rtl:space-x-reverse">
      <button
        onClick={() => router.push(`/my-wallet/${activeWallets[0]}`)}
        className="flex items-center gap-2 rounded-none px-4 whitespace-nowrap shadow-none first:rounded-s-lg last:rounded-e-lg hover:bg-white/[0.02] focus-visible:z-10"
      >
        <div className="flex items-center gap-2">
          <Wallet size={16} />
          <p className="font-medium">{wallets.length}</p>

          <div className="hidden items-center lg:flex">
            <p className="text-muted-foreground mx-2">·</p>
            <p className="font-medium">
              {formatAmount(totalWalletBalances.totalSolAmount, { precision: 3 })} SOL
            </p>
          </div>
        </div>
      </button>

      <Popover>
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

          <button className="text-destructive button hover:bg-accent flex items-center gap-2 p-4">
            <p> Hyperliquid wallet</p>
          </button>
        </PopoverContent>
      </Popover>
    </div>
  )
}
export default WalletsDropdown
