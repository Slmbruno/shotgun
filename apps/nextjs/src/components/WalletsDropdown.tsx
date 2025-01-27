"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { ChevronDown, Plus } from "lucide-react"

import { formatAddress } from "@shotgun/utils/format"

import { useAccountStore } from "~/stores"
import Identicon from "./Identicon"
import { Button } from "./ui"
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
    return <Button>Connect</Button>
  }

  const activeWallet = wallets[Number(selectedIndex)]

  console.log("activeWallet", activeWallet)
  console.log("naem", formatAddress(activeWallet?.address ?? ""))
  return (
    <div className="inline-flex -space-x-px divide-x divide-white/10 rounded-lg border border-white/10 shadow-sm rtl:space-x-reverse">
      <button
        onClick={() => router.push(`/my-wallet/${wallets[Number(selectedIndex)]?.address}`)}
        className="flex h-9 w-32 items-center gap-2 rounded-none pl-2 shadow-none first:rounded-s-lg last:rounded-e-lg hover:bg-white/[0.02] focus-visible:z-10"
      >
        <Identicon size={24} string={wallets[Number(selectedIndex)]?.address ?? ""} />
        <div className="text-start">
          {activeWallet?.name ? activeWallet.name : formatAddress(activeWallet?.address ?? "")}
          <p className="text-xs text-text-secondary">$4215.21</p>
        </div>
      </button>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            aria-label="Options"
            className="grid size-9 place-content-center rounded-none shadow-none first:rounded-s-lg last:rounded-e-lg hover:bg-white/[0.02] focus-visible:z-10"
          >
            <ChevronDown size={16} strokeWidth={2} aria-hidden="true" />
          </button>
        </DropdownMenuTrigger>

        <DropdownMenuContent
          className="max-w-64 md:max-w-xs"
          side="bottom"
          sideOffset={4}
          align="end"
        >
          <DropdownMenuRadioGroup value={selectedIndex} onValueChange={setSelectedIndex}>
            {wallets.map((option, index) => (
              <DropdownMenuRadioItem
                key={option.name}
                value={String(index)}
                className="items-start [&>span]:pt-1.5"
              >
                <div className="flex items-center gap-2">
                  <Identicon size={16} string={option.address} />
                  <span className="text-sm font-medium">
                    {option.name ?? formatAddress(option.address)}
                  </span>
                </div>
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>

          <button
            onClick={() => router.push("/manage-wallets")}
            className="items-start [&>span]:pt-1.5"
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
