"use client"

import { useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ChevronDown, Wallet } from "lucide-react"
import useLocalStorageState from "use-local-storage-state"

import { useGetUserAccountQuery } from "@shotgun/hooks/account"
import { useGetUserWalletsQuery } from "@shotgun/hooks/execution"
import usePortfolioBalances from "~/hooks/usePortfolioBalances"

import { cn } from "@shotgun/utils"
import { formatAddress, formatAmount } from "@shotgun/utils/format"
import { useAccountStore } from "@shotgun/zustand"

import { apiBaseUrl, executionApiBaseUrl } from "~/constants"
import { env } from "~/env"
import { buttonVariants } from "./ui/Button"
import Checkbox from "./ui/Checkbox"
import CopyButton from "./ui/CopyButton"
import { Label } from "./ui/Label"
import { Popover, PopoverContent, PopoverTrigger } from "./ui/Popover"
import Separator from "./ui/Separator"
import WalletDropdownRow from "./WalletDropdownRow"

const WalletsDropdown = () => {
  const [forceTestWallet, setForceTestWallet] = useLocalStorageState("force-test-wallet", {
    defaultValue: false,
  })

  const router = useRouter()

  const profile = useAccountStore((s) => s.profile)
  const activeWallets = useAccountStore((s) => s.activeWallets)
  const primaryWallet = useAccountStore((s) => s.primaryWallet)
  const { setPrimaryWallet, setActiveWallet } = useAccountStore((s) => s.actions)

  const { data: wallets } = useGetUserWalletsQuery(executionApiBaseUrl)
  const userAccountQuery = useGetUserAccountQuery(apiBaseUrl)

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

          <div className="flex items-center justify-between gap-2 p-4">
            <div>
              <p>Hyperliquid Wallet</p>
              {userAccountQuery.data && (
                <div className="flex items-center gap-1">
                  <p className="text-muted-foreground text-xs">
                    {formatAddress(userAccountQuery.data.wallet.address)}
                  </p>
                  <CopyButton text={userAccountQuery.data.wallet.address} size={12} />
                </div>
              )}
            </div>
            {(env.NODE_ENV === "development" || env.NEXT_PUBLIC_DEV_ENV === "true") && (
              <div className="flex items-center gap-2">
                <Label htmlFor="force-test" className="text-sm">
                  Test wallet
                </Label>{" "}
                <Checkbox
                  id="force-test"
                  checked={forceTestWallet}
                  onCheckedChange={(v) => setForceTestWallet(Boolean(v))}
                />
              </div>
            )}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  )
}
export default WalletsDropdown
