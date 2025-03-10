"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { ChevronDown, Plus } from "lucide-react"

import { formatAddress } from "@shotgun/utils/format"
import { useAccountStore } from "@shotgun/zustand"

import Identicon from "./Identicon"
import { Separator } from "./ui"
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

  if (wallets.length === 0) {
    return <></>
  }

  const activeWallet = wallets[Number(selectedIndex)]

  return (
    <div className="inline-flex -space-x-px divide-white/10 rounded-lg border-white/10 shadow-sm lg:divide-x lg:border rtl:space-x-reverse">
      <button
        onClick={() => router.push(`/my-wallet/${wallets[Number(selectedIndex)]?.address}`)}
        className="flex h-10 items-center gap-2 whitespace-nowrap rounded-none px-4 shadow-none first:rounded-s-lg last:rounded-e-lg hover:bg-white/[0.02] focus-visible:z-10"
      >
        <Identicon size={16} string={wallets[Number(selectedIndex)]?.address ?? ""} />

        <div className="flex items-center">
          <p className="font-medium lg:text-base">
            {activeWallet?.name ? activeWallet.name : formatAddress(activeWallet?.address ?? "")}
          </p>

          <div className="hidden items-center lg:flex">
            <p className="mx-2 text-muted-foreground">·</p>
            <p className="font-medium lg:text-base">102 SOL</p>
          </div>
        </div>
      </button>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            aria-label="Options"
            className="grid place-content-center rounded-none shadow-none first:rounded-s-lg last:rounded-e-lg hover:bg-white/[0.02] focus-visible:z-10 lg:size-10"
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
            <p className="p-1.5 font-semibold">Select Executing Wallet</p>

            <Separator />

            {wallets.map((option, index) => (
              <DropdownMenuRadioItem
                key={option.name}
                value={String(index)}
                className="items-center"
              >
                <div className="flex w-full items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Identicon size={32} string={option.address} />
                    <div>
                      <p className="font-medium">
                        {option.name !== "" ? option.name : formatAddress(option.address)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatAddress(option.address)}
                      </p>
                    </div>
                  </div>

                  <p className="text-muted-foreground">102 SOL</p>
                </div>
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>

          <Separator />

          <button
            onClick={() => {
              router.push("/settings?tab=wallet-management")
            }}
            className="items-start p-1.5"
          >
            <div className="flex items-center gap-2">
              <Plus size={16} />
              <span className="text-sm font-medium">Add Wallet</span>
            </div>
          </button>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
export default WalletsDropdown
