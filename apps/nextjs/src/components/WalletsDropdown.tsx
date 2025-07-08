"use client"

import { useEffect } from "react"
import Image from "next/image"
import Link from "next/link"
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

type Props = {
  trading?: boolean
  selectedWallet?: string
}

const WalletsDropdown = ({ trading }: Props) => {
  const [forceTestWallet, setForceTestWallet] = useLocalStorageState("force-test-wallet", {
    defaultValue: false,
  })

  const profile = useAccountStore((s) => s.profile)
  const activeWallets = useAccountStore((s) => s.activeWallets)
  const primaryWallet = useAccountStore((s) => s.primaryWallet)
  const { setPrimaryWallet, setActiveWallet } = useAccountStore((s) => s.actions)

  const { data: wallets } = useGetUserWalletsQuery(executionApiBaseUrl)
  const userAccountQuery = useGetUserAccountQuery(apiBaseUrl)

  const { totalWalletBalances, balancesByWallet } = usePortfolioBalances(
    wallets?.map((wallet) => wallet.address) ?? []
  )

  const selectedWalletsBalances = activeWallets.reduce((acc, wallet) => {
    return acc + (balancesByWallet[wallet]?.solAmount ?? 0)
  }, 0)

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
      <PopoverTrigger
        className={cn(
          "hover:bg-accent flex h-fit shrink-0 items-center gap-2 rounded-md border px-3 py-2.5 text-xs whitespace-nowrap"
        )}
      >
        {trading ? (
          <>
            <Wallet size={16} className="stroke-muted-foreground" />
            <p className="text-muted-foreground font-medium">{activeWallets.length}</p>
            <div className="flex items-center gap-1">
              <p className="font-medium">
                {formatAmount(selectedWalletsBalances, { precision: 2 })} SOL
              </p>
            </div>
          </>
        ) : (
          <>
            <Wallet size={16} className="stroke-muted-foreground" />
            <p className="text-muted-foreground font-medium">{activeWallets.length}</p>

            <div className="flex items-center gap-1">
              <Image src="/Solana.svg" alt="SOL" width={10} height={10} />
              <p className="font-medium">
                {formatAmount(totalWalletBalances.totalSolAmount, { precision: 3 })} SOL
              </p>
            </div>

            <Separator orientation="vertical" className="mx-2 h-3" />

            <div className="flex items-center gap-1">
              <Image
                src="/USD.png"
                alt="USD"
                width={12}
                height={12}
                className="rounded-full border"
              />
              <p className="text-xs font-medium text-red-500">
                {formatAmount(totalWalletBalances.totalSolValue, { precision: 2 })}
              </p>
            </div>
          </>
        )}
        <ChevronDown size={16} />
      </PopoverTrigger>

      <PopoverContent
        className="ml-[20%] w-72 md:max-w-xs lg:ml-0"
        side="bottom"
        sideOffset={4}
        align="end"
      >
        {!trading && (
          <>
            <div className="flex items-center justify-between py-1 pr-1 pl-3">
              <p className="text-xs font-medium">Trading Wallets</p>

              <Link
                href="/wallet-management"
                className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "text-primary!")}
              >
                Manage
              </Link>
            </div>

            <Separator />
          </>
        )}

        {wallets.map((wallet, index) => (
          <WalletDropdownRow key={index} wallet={wallet} />
        ))}

        {!trading && (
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
        )}
      </PopoverContent>
    </Popover>
  )
}
export default WalletsDropdown
