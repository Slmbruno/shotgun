import React, { useState } from "react"
import { ChevronDown } from "lucide-react"

import { useCurrencyFormatter } from "~/hooks"

import { Image, Input } from "~/components/ui"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/Dialog"

import { formatAddress, formatAmount } from "@shotgun/utils/format"

import tokens from "./mockdata.json"

type Props = {
  token: BuyToken
  onSubmit: (token: BuyToken) => void
}

export type BuyToken = {
  denom: string
  maket: string
  address: string
  amount: number
  usd_value: number
  image: string
}

const TokenSelectDialog = ({ token, onSubmit }: Props) => {
  const [isOpen, setIsOpen] = useState(false)

  const { formatCurrency } = useCurrencyFormatter()

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger className="flex items-center gap-3 rounded-lg border border-white/5 px-4 py-2">
        <Image src={token.image} alt="" className="size-6 shrink-0 rounded-full" />

        {token.denom}
        <ChevronDown className="size-4 stroke-text-secondary" />
      </DialogTrigger>

      <DialogContent className="h-[40%]">
        <DialogHeader>
          <DialogTitle>Select Token</DialogTitle>
        </DialogHeader>
        <div className="p-4">
          <Input className="w-full" placeholder="Search by token or address" inputClassname="" />
        </div>

        <div className="flex h-full flex-col gap-2 overflow-y-scroll p-4">
          {tokens.map((token) => (
            <button
              onClick={() => {
                onSubmit(token)
                setIsOpen(false)
              }}
              key={token.address}
              className="flex items-center justify-between gap-2 rounded-md bg-white/[0.02] p-2 hover:bg-white/10"
            >
              <div className="flex items-center gap-3">
                <Image src={token.image} alt="" className="size-10 shrink-0 rounded-full" />
                <div className="text-start">
                  <p className="text-base font-bold">{token.denom}</p>
                  <p className="text-text-secondary">{token.maket}</p>
                  <p className="text-text-secondary">{formatAddress(token.address)}</p>
                </div>
              </div>

              <div>
                <p className="text-text-secondary">{formatAmount(token.amount)}</p>
                <p className="text-text-secondary">{formatCurrency(token.usd_value)}</p>
              </div>
            </button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default TokenSelectDialog
