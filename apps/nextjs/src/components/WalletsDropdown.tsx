"use client"

import { useEffect } from "react"
import Image from "next/image"
import Link from "next/link"
import { ChevronDown, Wallet } from "lucide-react"

import useWalletDataClient from "~/app/trade/spot/_components/useWalletData"

import { cn } from "@shotgun/utils"
import { formatAmount } from "@shotgun/utils/format"
import { useAccountStore } from "@shotgun/zustand"

import { useHyperliquidStore } from "~/app/trade/perps/hyperliquid-store"
import PerpsWalletDropdownRow from "./PerpsWalletDropdownRow"
import SpotWalletDropdownRow from "./SpotWalletDropdownRow"
import { buttonVariants } from "./ui/Button"
import { Popover, PopoverContent, PopoverTrigger } from "./ui/Popover"
import Separator from "./ui/Separator"

type Props = {
  trading?: boolean
  perps?: boolean
  selectedWallet?: string
  size?: "sm" | "md"
  instant?: boolean
}

const WalletsDropdown = ({ trading, perps = false, size = "md" }: Props) => {
  const profile = useAccountStore((s) => s.profile)
  const activeWallets = useAccountStore((s) => s.activeWallets)
  const primaryWallet = useAccountStore((s) => s.primaryWallet)
  const { setPrimaryWallet, setActiveWallet } = useAccountStore((s) => s.actions)

  const { spotWallets, perpsWallet, totalWalletBalances, balancesByWallet } = useWalletDataClient()

  const selectedWalletsBalances = activeWallets.reduce((acc, wallet) => {
    return acc + (balancesByWallet[wallet]?.solAmount ?? 0)
  }, 0)

  const webData2 = useHyperliquidStore((state) => state.webData2)

  // TODO: this is a hack to set the primary wallet and active wallet when the user has no wallets
  useEffect(() => {
    if (!spotWallets || spotWallets.length === 0) return

    if (primaryWallet && !spotWallets.some((w) => w.address === primaryWallet)) {
      setActiveWallet(spotWallets[0]?.address ?? "")

      return
    }

    if (activeWallets.length === 0) {
      setActiveWallet(spotWallets[0]?.address ?? "")
      return
    }

    if (!primaryWallet) {
      setPrimaryWallet(spotWallets[0]?.address ?? "")
    }
  }, [spotWallets, primaryWallet, setPrimaryWallet, activeWallets.length, setActiveWallet])

  if (!spotWallets || spotWallets.length === 0 || !profile) {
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
            <div className="mr-2 flex items-center gap-1">
              <Wallet size={size === "sm" ? 12 : 16} className="stroke-foreground-tertiary" />
              <p className="text-foreground-tertiary font-medium">{activeWallets.length}</p>
            </div>
            <div className="flex items-center gap-1">
              <Image src="/Solana.svg" alt="SOL" width={10} height={10} />
              <p className="font-medium">
                {formatAmount(selectedWalletsBalances, { precision: 2 })} SOL
              </p>
            </div>
          </>
        ) : (
          <>
            <div className="flex items-center gap-1">
              <Wallet size={size === "sm" ? 12 : 16} className="stroke-foreground-tertiary" />
              <p className="text-foreground-tertiary font-medium">{activeWallets.length}</p>
            </div>

            <div className="flex justify-center gap-2 min-[1090px]:flex! lg:hidden">
              <div className="flex items-center gap-1">
                <Image src="/Solana.svg" alt="SOL" width={10} height={10} />
                <p className="font-medium">
                  {formatAmount(totalWalletBalances.totalSolAmount, { precision: 3 })}
                </p>
              </div>

              <Separator orientation="vertical" className="h-3" />

              <div className="flex items-center gap-1">
                <Image
                  src="/usdc-hyperliquid.svg"
                  alt="USD"
                  width={16}
                  height={16}
                  className="rounded-full border"
                />
                <p className="text-xs font-medium">
                  {formatAmount(webData2?.clearinghouseState.withdrawable, {
                    precision: 2,
                  })}
                </p>
              </div>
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

        {spotWallets.map((wallet, index) => (
          <SpotWalletDropdownRow key={index} wallet={wallet} />
        ))}

        {perps && (
          <>
            <Separator />

            {perpsWallet && <PerpsWalletDropdownRow wallet={perpsWallet} />}
          </>
        )}
      </PopoverContent>
    </Popover>
  )
}
export default WalletsDropdown
