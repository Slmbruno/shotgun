import React, { useState } from "react"
import { ChevronDown, Search } from "lucide-react"

import { useCurrencyFormatter, useDebounce } from "@shotgun/hooks"
import { useTokensSearchQuery } from "@shotgun/hooks/swap"

import Loader from "~/components/Loader"
import { Button, Image, Input } from "~/components/ui"
import { buttonVariants } from "~/components/ui/Button"
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/Dialog"

import { ExecutionToken } from "@shotgun/types/execution"
import { cn } from "@shotgun/utils"
import { formatAddress } from "@shotgun/utils/format"

import { apiBaseUrl } from "~/constants"

export type BuyToken = {
  denom: string
  market: string
  address: string
  amount: number
  price: number
  priceChange: number | null
  image: string | undefined
}

type Props = {
  className?: string
  tokenData: ExecutionToken[]
  switchTokens: () => void
  pairToken: BuyToken
  tokenPrices: Record<string, number>
  walletBalances: Record<string, number>
  token: BuyToken
  onSubmit: (token: BuyToken) => void
}

const TokenSelectDialog = ({
  tokenData,
  tokenPrices,
  walletBalances,
  token,
  onSubmit,
  switchTokens,
  pairToken,
}: Props) => {
  const [isOpen, setIsOpen] = useState(false)
  const [search, setSearch] = useState("")

  const debouncedInput = useDebounce(search, 500)

  const { data: searchResults, isLoading } = useTokensSearchQuery(apiBaseUrl, debouncedInput)

  const { formatCurrency } = useCurrencyFormatter()

  const getTokenAmount = (token: ExecutionToken) => {
    return walletBalances[token.address ?? token.denom] ?? 0
  }

  const checkTokenPair = (token: ExecutionToken) => {
    if (token.address === pairToken.address || token.denom === pairToken.denom) {
      switchTokens()

      return
    }

    onSubmit({
      denom: token.denom,
      market: token.name,
      address: token.address ?? "",
      amount: getTokenAmount(token),
      price: tokenPrices[token.address ?? token.denom] ?? 0,
      image: undefined,
      priceChange: token.coingecko_data?.price_change_1d ?? null,
    })
    setIsOpen(false)
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger
        className={cn(buttonVariants({ variant: "outline" }), "h-10 w-32 justify-between")}
      >
        <div className="flex items-center gap-2">
          <Image src={token.image} alt="" className="size-6 shrink-0 rounded-full" />
          {token.denom}
        </div>
        <ChevronDown className="stroke-muted-foreground size-4" />
      </DialogTrigger>

      <DialogContent width="md">
        <DialogHeader>
          <DialogTitle>Select a token</DialogTitle>
        </DialogHeader>

        <DialogBody className="h-[700px] gap-5">
          <Input
            className="w-full border-none hover:bg-transparent"
            prefix={<Search size={16} className="stroke-muted-foreground" />}
            placeholder="Search by token or address"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <div className="scrollbar-hide flex w-full gap-2 overflow-x-scroll overflow-y-visible">
            {tokenData.map((token) => {
              return (
                <Button
                  key={token.address}
                  variant="outline"
                  onClick={() => checkTokenPair(token)}
                  className="gap-2"
                >
                  <Image src={undefined} alt="" className="size-5 shrink-0 rounded-full" />
                  <p className="text-base">{token.denom}</p>
                </Button>
              )
            })}
          </div>

          <div className="flex h-full flex-col gap-2 overflow-y-scroll">
            {isLoading ? (
              <Loader contained />
            ) : (
              (search !== "" ? searchResults || [] : tokenData).map((token) => {
                return (
                  <button
                    onClick={() => checkTokenPair(token)}
                    key={token.address}
                    className="flex items-center justify-between gap-2 rounded-md p-2 hover:bg-white/[0.02]"
                  >
                    <div className="flex items-center gap-3">
                      <Image src={undefined} alt="" className="size-10 shrink-0 rounded-full" />

                      <div className="text-start">
                        <div className="flex items-center gap-1">
                          <p className="text-base font-semibold">{token.denom}</p>
                          {/* <Verified className="stroke-background size-4 fill-white" /> */}
                        </div>

                        <p className="text-muted-foreground">
                          {token.name} · {formatAddress(token.address ?? "")}
                        </p>
                      </div>
                    </div>

                    <div className="text-end">
                      <p className="text-muted-foreground">{getTokenAmount(token)}</p>
                      <p className="text-muted-foreground">
                        {formatCurrency(
                          getTokenAmount(token) *
                            (tokenPrices[
                              token.address ?? "So11111111111111111111111111111111111111112"
                            ] ?? 0)
                        )}
                      </p>
                    </div>
                  </button>
                )
              })
            )}
          </div>
        </DialogBody>
      </DialogContent>
    </Dialog>
  )
}

export default TokenSelectDialog
