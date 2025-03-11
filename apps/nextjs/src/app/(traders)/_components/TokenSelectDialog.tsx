import React, { useState } from "react"
import { ChevronDown, Search, Verified } from "lucide-react"

import { useCurrencyFormatter } from "@shotgun/hooks"

import { Button, Image, Input } from "~/components/ui"
import { Dialog, DialogContent, DialogTrigger } from "~/components/ui/Dialog"

import { cn } from "@shotgun/utils"
import { formatAddress, formatAmount } from "@shotgun/utils/format"

import tokens from "./mockdata.json"

export type BuyToken = {
  denom: string
  maket: string
  address: string
  amount: number
  usd_value: number
  image: string
}

type Props = {
  className?: string
  token: BuyToken
  onSubmit: (token: BuyToken) => void
}

const TokenSelectDialog = ({ token, className = "", onSubmit }: Props) => {
  const [isOpen, setIsOpen] = useState(false)

  const { formatCurrency } = useCurrencyFormatter()

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger
        className={cn(
          "flex items-center justify-between gap-3 rounded-lg border border-white/5 px-4 py-2",
          className
        )}
      >
        <div className="flex items-center gap-2">
          <Image src={token.image} alt="" className="size-6 shrink-0 rounded-full" />

          {token.denom}
        </div>
        <ChevronDown className="size-4 stroke-muted-foreground" />
      </DialogTrigger>

      <DialogContent className="h-[70%]">
        <div className="p-4">
          <Input
            className="w-full border-none hover:bg-transparent"
            prefix={<Search size={16} className="stroke-muted-foreground" />}
            placeholder="Search by token or address"
          />
        </div>

        <div className="scrollbar-hidden flex gap-2 px-4">
          {tokens.map((token) => (
            <Button
              key={token.address}
              variant="outline"
              onClick={() => {
                onSubmit(token)
                setIsOpen(false)
              }}
              className="gap-2"
            >
              <Image src={token.image} alt="" className="size-5 shrink-0 rounded-full" />
              <p className="text-base">{token.denom}</p>
            </Button>
          ))}
        </div>

        <div className="flex h-full flex-col gap-2 overflow-y-scroll p-4">
          {tokens.map((token) => (
            <button
              onClick={() => {
                onSubmit(token)
                setIsOpen(false)
              }}
              key={token.address}
              className="flex items-center justify-between gap-2 rounded-md p-2 hover:bg-white/[0.02]"
            >
              <div className="flex items-center gap-3">
                <Image src={token.image} alt="" className="size-10 shrink-0 rounded-full" />

                <div className="text-start">
                  <div className="flex items-center gap-1">
                    <p className="text-base font-semibold">{token.denom}</p>
                    <Verified className="size-4 fill-white stroke-background" />
                  </div>

                  <p className="text-muted-foreground">
                    {token.maket} · {formatAddress(token.address)}
                  </p>
                </div>
              </div>

              <div className="text-end">
                <p className="text-muted-foreground">{formatAmount(token.amount)}</p>
                <p className="text-muted-foreground">{formatCurrency(token.usd_value)}</p>
              </div>
            </button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default TokenSelectDialog
