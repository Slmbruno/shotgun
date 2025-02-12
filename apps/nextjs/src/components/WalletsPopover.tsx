import React from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"

import { useCurrencyFormatter } from "~/hooks"

import { Popover, PopoverContent, PopoverTrigger } from "~/components/ui/Popover"

import { PROTOCOLS } from "@shotgun/constants/protocols"
import { useAccountStore } from "@shotgun/zustand"

const WalletsPopover = () => {
  const wallet = useAccountStore((s) => s.wallet)
  const wallets = useAccountStore((s) => s.wallets)

  const router = useRouter()
  const { formatCurrency } = useCurrencyFormatter()

  return (
    <Popover>
      <PopoverTrigger asChild className="[&>span]:line-clamp-1 [&[data-state=open]>svg]:rotate-180">
        <div className="flex cursor-pointer gap-4 rounded-md bg-white/5 px-2 py-1.5">
          <p>Wallet</p>
          <p>{formatCurrency(123.12)}</p>
        </div>
      </PopoverTrigger>

      <PopoverContent align="end" className="w-[274px] border border-border p-1">
        {wallets.map((entry, index) => (
          <button
            key={index}
            onClick={() => wallet && router.push(`/traders/${entry.apiKey}`)}
            className="relative flex w-full cursor-pointer select-none items-center rounded-lg py-1.5 pl-2 pr-8 text-xs text-text-secondary outline-none hover:bg-hover-secondary hover:text-white lg:text-sm"
          >
            <div className="flex items-center gap-2">
              <Image
                alt=""
                src={PROTOCOLS[entry.protocolKey].image}
                width={16}
                height={16}
                className="size-4 rounded-full"
              />
              <p>{entry.name}</p>
            </div>
          </button>
        ))}
      </PopoverContent>
    </Popover>
  )
}

export default WalletsPopover
