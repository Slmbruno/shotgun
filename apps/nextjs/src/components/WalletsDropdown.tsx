"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ChevronDown, Plus } from "lucide-react"

import { useGetUserWalletsQuery } from "@shotgun/hooks/execution"

import { cn } from "@shotgun/utils"
import { formatAddress } from "@shotgun/utils/format"
import { useAccountStore } from "@shotgun/zustand"

import { apiBaseUrl } from "~/constants"
import Identicon from "./Identicon"
import { Separator } from "./ui"
import { buttonVariants } from "./ui/Button"
import { Popover, PopoverContent, PopoverTrigger } from "./ui/Popover"
import { RadioGroup } from "./ui/RadioGroup"
import WalletDropdownRow from "./WalletDropdownRow"

const WalletsDropdown = () => {
  const [selectedIndex, setSelectedIndex] = useState("0")

  const router = useRouter()

  const profile = useAccountStore((s) => s.profile)
  const activeWallet = useAccountStore((s) => s.activeWallet)

  const { data: wallets } = useGetUserWalletsQuery(apiBaseUrl)

  if (!activeWallet || !wallets || wallets.length === 0 || !profile) {
    return <></>
  }

  return (
    <div className="border-input bg-background/[0.01] divide-input inline-flex h-9 -space-x-px rounded-lg lg:divide-x lg:border lg:shadow-xs rtl:space-x-reverse">
      <button
        onClick={() => router.push(`/my-wallet/${activeWallet.address}`)}
        className="flex items-center gap-2 rounded-none px-4 whitespace-nowrap shadow-none first:rounded-s-lg last:rounded-e-lg hover:bg-white/[0.02] focus-visible:z-10"
      >
        <Identicon size={16} string={activeWallet.address} />

        <div className="flex items-center">
          <p className="font-medium">
            {activeWallet.wallet_name
              ? activeWallet.wallet_name
              : formatAddress(activeWallet.address)}
          </p>

          <div className="hidden items-center lg:flex">
            <p className="text-muted-foreground mx-2">·</p>
            <p className="font-medium">102 SOL</p>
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
            <p>Executing Wallet</p>

            <Link
              href="/settings?tab=wallet-management"
              className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "text-primary!")}
            >
              <Plus size={12} />
              Add New
            </Link>
          </div>

          <Separator />

          <RadioGroup value={selectedIndex} onValueChange={setSelectedIndex}>
            {wallets.map((wallet, index) => (
              <WalletDropdownRow key={wallet.id} wallet={wallet} index={index} />
            ))}
          </RadioGroup>
        </PopoverContent>
      </Popover>
    </div>
  )
}
export default WalletsDropdown
