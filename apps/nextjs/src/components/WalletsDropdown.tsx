"use client"

import { useEffect } from "react"
import Image from "next/image"
import Link from "next/link"
import { ChevronDown, Wallet } from "lucide-react"
import useLocalStorageState from "use-local-storage-state"

import { useGetUserWalletsQuery } from "@shotgun/hooks/execution"
import usePortfolioBalances from "~/hooks/usePortfolioBalances"

import { ChainKeys } from "@shotgun/types/chains"
import { cn } from "@shotgun/utils"
import { formatAmount } from "@shotgun/utils/format"
import { useAccountStore } from "@shotgun/zustand"

import { useHyperliquidStore } from "~/app/trade/perps/hyperliquid-store"
import { executionApiBaseUrl } from "~/constants"
import { env } from "~/env"
import PerpsWalletDropdownRow from "./PerpsWalletDropdownRow"
import SpotWalletDropdownRow from "./SpotWalletDropdownRow"
import { buttonVariants } from "./ui/Button"
import Checkbox from "./ui/Checkbox"
import { Label } from "./ui/Label"
import { Popover, PopoverContent, PopoverTrigger } from "./ui/Popover"
import Separator from "./ui/Separator"

type Props = {
  trading?: boolean
  selectedWallet?: string
  size?: "sm" | "md"
}

const WalletsDropdown = ({ trading, size = "md" }: Props) => {
  const [forceTestWallet, setForceTestWallet] = useLocalStorageState("force-test-wallet", {
    defaultValue: false,
  })

  const profile = useAccountStore((s) => s.profile)
  const activeWallets = useAccountStore((s) => s.activeWallets)
  const primaryWallet = useAccountStore((s) => s.primaryWallet)
  const { setPrimaryWallet, setActiveWallet } = useAccountStore((s) => s.actions)

  const { data: wallets } = useGetUserWalletsQuery(executionApiBaseUrl)

  const { totalWalletBalances, balancesByWallet } = usePortfolioBalances(
    wallets
      ?.filter((wallet) => wallet.chain === ChainKeys.SOLANA)
      .map((wallet) => wallet.address) ?? []
  )

  const selectedWalletsBalances = activeWallets.reduce((acc, wallet) => {
    return acc + (balancesByWallet[wallet]?.solAmount ?? 0)
  }, 0)

  const webData2 = useHyperliquidStore((state) => state.webData2)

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
          "hover:bg-accent flex shrink-0 items-center gap-2 rounded-md border text-xs whitespace-nowrap",
          {
            sm: "h-6 px-2",
            md: "h-fit px-3 py-2.5",
          }[size]
        )}
      >
        {trading ? (
          <>
            <div className="flex items-center gap-1">
              <Wallet size={size === "sm" ? 12 : 16} className="stroke-muted-foreground" />
              <p className="text-muted-foreground font-medium">{activeWallets.length}</p>
              <Separator orientation="vertical" className="h-3" />
            </div>
            <div className="flex items-center gap-1">
              <p className="font-medium">
                {formatAmount(selectedWalletsBalances, { precision: 2 })} SOL
              </p>
            </div>
          </>
        ) : (
          <>
            <div className="flex items-center gap-1">
              <Wallet size={size === "sm" ? 12 : 16} className="stroke-muted-foreground" />
              <p className="text-muted-foreground font-medium">{activeWallets.length}</p>
            </div>

            <div className="flex items-center gap-1">
              <Image src="/Solana.svg" alt="SOL" width={10} height={10} />
              <p className="font-medium">
                {formatAmount(totalWalletBalances.totalSolAmount, { precision: 3 })}
              </p>
            </div>

            <Separator orientation="vertical" className="h-3" />

            <div className="flex items-center gap-1">
              <Image
                src="/USD.png"
                alt="USD"
                width={12}
                height={12}
                className="rounded-full border"
              />
              <p className="text-xs font-medium">
                {formatAmount(webData2?.clearinghouseState.marginSummary.accountValue, {
                  precision: 2,
                })}
              </p>
            </div>
          </>
        )}
        {size === "md" && <ChevronDown size={16} />}
      </PopoverTrigger>

      <PopoverContent
        className="ml-[20%] w-72 md:max-w-xs lg:ml-0"
        side="bottom"
        sideOffset={4}
        align={size === "sm" ? "center" : "end"}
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

        {wallets.map((wallet, index) =>
          wallet.chain === ChainKeys.SOLANA ? (
            <SpotWalletDropdownRow key={index} wallet={wallet} />
          ) : (
            <PerpsWalletDropdownRow key={index} wallet={wallet} />
          )
        )}

        {/* {!trading && (
          <>
            <Separator />

            <div className="flex w-full items-center justify-between px-4 py-3">
              <div className="flex items-center">
                <Checkbox checked={true} disabled />

                <Identicon
                  size={32}
                  hyperliquid
                  string={userAccountQuery.data?.wallet.address ?? ""}
                  className="mr-2.5 ml-4"
                />
                <div>
                  <p className="font-medium">Perps Wallet</p>

                  <div className="flex items-center gap-1">
                    <p className="text-muted-foreground text-xs">
                      {formatAddress(userAccountQuery.data?.wallet.address ?? "")}
                    </p>
                    <CopyButton text={userAccountQuery.data?.wallet.address ?? ""} size={12} />
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <Image
                  src="/USD.png"
                  alt="USD"
                  width={12}
                  height={12}
                  className="rounded-full border"
                />
                <p className="text-muted-foreground text-xs">
                  {formatAmount(webData2?.clearinghouseState.marginSummary.accountValue, {
                    precision: 2,
                  })}{" "}
                  USDC
                </p>
              </div>
            </div>
          </>
        )} */}

        {(env.NODE_ENV === "development" || env.NEXT_PUBLIC_DEV_ENV === "true") && (
          <div className="mx-auto flex items-center gap-2 pb-2">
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
      </PopoverContent>
    </Popover>
  )
}
export default WalletsDropdown
