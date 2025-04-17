"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ChevronDown, Plus, Wallet } from "lucide-react"

import { cn } from "@shotgun/utils"
import { formatAddress } from "@shotgun/utils/format"
import { useAccountStore } from "@shotgun/zustand"

import Identicon from "./Identicon"
import { Separator } from "./ui"
import { buttonVariants } from "./ui/Button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "./ui/DropdownMenu"

const WalletsDropdown = () => {
  const [selectedIndex, setSelectedIndex] = useState("0")

  const router = useRouter()
  const wallets = useAccountStore((s) => s.wallets)
  const mainWallet = useAccountStore((s) => s.wallet)
  const profile = useAccountStore((s) => s.profile)
  const { connect } = useAccountStore((s) => s.actions)

  if (!mainWallet || wallets.length === 0 || !profile) {
    return <></>
  }

  return (
    <div className="border-input/[0.12] bg-background/[0.01] divide-input/[0.12] inline-flex h-9 -space-x-px rounded-lg shadow-xs lg:divide-x lg:border rtl:space-x-reverse">
      <button
        onClick={() => router.push(`/my-wallet/${mainWallet.address}`)}
        className="flex items-center gap-2 rounded-none px-4 whitespace-nowrap shadow-none first:rounded-s-lg last:rounded-e-lg hover:bg-white/[0.02] focus-visible:z-10"
      >
        <Identicon size={16} string={mainWallet.address} />

        <div className="flex items-center">
          <p className="font-medium">
            {
              // eslint-disable-next-line @typescript-eslint/prefer-nullish-coalescing
              mainWallet.name ? mainWallet.name : formatAddress(mainWallet.address)
            }
          </p>

          <div className="hidden items-center lg:flex">
            <p className="text-muted-foreground mx-2">·</p>
            <p className="font-medium">102 SOL</p>
          </div>
        </div>
      </button>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            aria-label="Options"
            className="grid place-content-center rounded-none shadow-none first:rounded-s-lg last:rounded-e-lg hover:bg-white/[0.02] focus-visible:z-10 lg:size-[34px]"
          >
            <ChevronDown size={16} strokeWidth={2} aria-hidden="true" />
          </button>
        </DropdownMenuTrigger>

        <DropdownMenuContent
          className="ml-[20%] w-72 md:max-w-xs lg:ml-0"
          side="bottom"
          sideOffset={4}
          align="end"
        >
          <DropdownMenuRadioGroup value={selectedIndex} onValueChange={setSelectedIndex}>
            <div className="flex items-center gap-3 p-1.5">
              <Wallet size={16} />
              <p>Select Executing Wallet</p>
            </div>

            <Separator />

            {wallets.map((option, index) => (
              <DropdownMenuRadioItem
                key={option.name}
                value={String(index)}
                className="items-center"
                onClick={() => connect(option.address)}
              >
                <div className="flex w-full items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Identicon size={32} string={option.address} />
                    <div>
                      <p className="font-medium">
                        {option.name !== "" ? option.name : formatAddress(option.address)}
                      </p>
                      <p className="text-muted-foreground text-xs">
                        {formatAddress(option.address)}
                      </p>
                    </div>
                  </div>

                  <p className="text-muted-foreground text-xs">102 SOL</p>
                </div>
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>

          <Separator />

          <div className="w-full pt-1">
            <Link
              href="/settings?tab=wallet-management"
              className={cn(buttonVariants({ variant: "outline" }), "w-full")}
            >
              <Plus size={16} />
              <span className="text- bg-muted-foreground text-sm font-medium">Add Wallet</span>
            </Link>
          </div>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
export default WalletsDropdown
