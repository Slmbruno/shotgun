import React, { useId, useMemo, useState } from "react"
import { ChevronDown, Search, User2, X } from "lucide-react"

import useBuySellTokens from "../_hooks/useBuySellTokens"
import { useCurrencyFormatter, useDebounce, useSearchQuery } from "@shotgun/hooks"

import Loader from "~/components/Loader"
import { Button, Image, Input, Separator } from "~/components/ui"
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/Dialog"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { SwapToken } from "@shotgun/types/swap"
import { formatAddress, formatAmount } from "@shotgun/utils/format"

import { apiBaseUrl } from "~/constants"
import { useIsDesktop } from "~/context/ScreenWidthProvider"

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
  type: "sell" | "buy"
  token: SwapToken | null
  pairToken: SwapToken | null
  swapWallet: string
  switchTokens: () => void
  onSubmit: (token: SwapToken) => void
}

const TokenSelectDialog = ({
  type,
  token,
  swapWallet,
  pairToken,
  onSubmit,
  switchTokens,
}: Props) => {
  const [isOpen, setIsOpen] = useState(false)
  const [search, setSearch] = useState("")

  const id = useId()

  const isDesktop = useIsDesktop()
  const [debouncedInput] = useDebounce(search, 500)

  const { data: searchResults } = useSearchQuery(apiBaseUrl, {
    query: debouncedInput,
  })

  const { buyTokens, sellTokens, isBuyTokensLoading, isSellTokensLoading } =
    useBuySellTokens(swapWallet)

  const { tokens, isLoading } = useMemo(() => {
    return {
      tokens: type === "sell" ? sellTokens : buyTokens,
      isLoading: type === "sell" ? isSellTokensLoading : isBuyTokensLoading,
    }
  }, [type, sellTokens, buyTokens, isSellTokensLoading, isBuyTokensLoading])

  const { formatCurrency } = useCurrencyFormatter()

  const checkTokenPair = (address: string, token: SwapToken) => {
    if (address === pairToken?.address || token.denom === pairToken?.denom) {
      switchTokens()
    } else {
      onSubmit(token)
    }

    setIsOpen(false)
  }

  const handleOpenChange = () => {
    setIsOpen(!isOpen)
    setSearch("")
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger className="bg-input hover:bg-secondary flex shrink-0 items-center justify-between gap-2 rounded-xl p-2">
        {token ? (
          <div className="flex items-center gap-2">
            <Image src={token.image} alt="" className="size-6 shrink-0 rounded-full border" />
            <p className="text-base font-semibold">{token.denom}</p>
          </div>
        ) : (
          <p className="text-foreground-tertiary">Select a token</p>
        )}

        <ChevronDown className="stroke-foreground-tertiary size-4" />
      </DialogTrigger>

      <DialogContent closeButton={false} width={isDesktop ? "md" : "mobile"}>
        <DialogTitle className="sr-only hidden">Select a token</DialogTitle>
        <DialogDescription className="hidden"></DialogDescription>

        <DialogBody className="h-[500px] !p-0">
          <div className="relative p-2">
            <div className="text-foreground-tertiary/80 pointer-events-none absolute inset-y-0 start-0 flex items-center justify-center ps-3 peer-disabled:opacity-50">
              <Search size={16} aria-hidden="true" />
            </div>

            <Input
              id={id}
              className="peer text-foreground-tertiary border-none! ps-9 pe-9"
              placeholder="Search by token or paste a token address"
              inputClassname="placeholder:text-foreground-tertiary"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <div className="absolute inset-y-0 end-0 z-30 flex items-center justify-center pe-2">
              {/* {isDesktop ? (
                <kbd className="text-foreground-tertiary inline-flex h-5 max-h-full items-center rounded-sm px-1 font-[inherit] text-[0.625rem] font-medium hover:bg-white/[0.02]">
                  Esc
                </kbd>
              ) : ( */}
              <Button variant="ghost" size="icon" onClick={handleOpenChange}>
                <X size={16} />
              </Button>
              {/* )} */}
            </div>
          </div>

          <Separator />

          <div className="scrollbar-hide flex w-full shrink-0 gap-2 overflow-x-scroll overflow-y-visible px-2 pt-2 pb-4">
            {tokens.map((token) => {
              return (
                <Button
                  key={token.address}
                  variant="outline"
                  className="gap-2"
                  onClick={() => checkTokenPair(token.address, token)}
                >
                  <Image
                    src={token.image ? decodeURIComponent(token.image) : undefined}
                    alt=""
                    className="size-4 shrink-0 rounded-full border"
                  />
                  <p className="font-medium">{token.denom}</p>
                </Button>
              )
            })}
          </div>

          <div className="custom-scrollbar flex size-full flex-col gap-2 overflow-y-scroll px-2">
            {isLoading ? (
              <Loader contained />
            ) : (
              (search !== ""
                ? (searchResults || [])
                    .filter((e) => e.type === "token")
                    .map((entry) => {
                      const token: SwapToken = {
                        ...entry,
                        address: entry.data.metadata.address,
                        denom: entry.data.metadata.symbol ?? "",
                        amount: 0,
                        image: entry.data.metadata.image ?? undefined,
                        name: entry.data.metadata.name ?? "",
                        price: entry.data.pool.price,
                        price_change_24h: null,
                        holders: entry.data.holders.count,
                        decimals: entry.data.metadata.decimals ?? 0,
                      }

                      return token
                    })
                : tokens.sort(
                    (a, b) => Number(b.amount) * (b.price ?? 0) - Number(a.amount) * (a.price ?? 0)
                  )
              ).map((token) => {
                return (
                  <div
                    key={token.address}
                    onClick={() => checkTokenPair(token.address, token)}
                    className="flex items-center justify-between gap-2 rounded-md p-2 hover:bg-white/[0.02]"
                  >
                    <div className="flex items-center gap-3">
                      <Image
                        src={token.image}
                        alt=""
                        className="size-10 shrink-0 rounded-full border"
                      />

                      <div className="text-start">
                        <div className="flex items-center gap-1">
                          <p className="font-semibold">{token.denom}</p>

                          {token.holders && (
                            <Tooltip>
                              <TooltipTrigger>
                                <div className="text-foreground-tertiary flex items-center gap-1 text-xs">
                                  <User2 className="size-3" />
                                  {formatAmount(token.holders, { precision: 2, abbreviate: true })}
                                </div>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>Holders</p>
                              </TooltipContent>
                            </Tooltip>
                          )}
                        </div>

                        <p className="text-foreground-tertiary">
                          {token.name} · {formatAddress(token.address)}
                        </p>
                      </div>
                    </div>

                    {type === "sell" ? (
                      <div className="text-end">
                        <p className="text-foreground-tertiary">{token.amount}</p>
                        <p className="text-foreground-tertiary">
                          {formatCurrency(Number(token.amount) * (token.price ?? 0))}
                        </p>
                      </div>
                    ) : (
                      <div className="text-end">
                        <p className="text-foreground-tertiary">
                          {formatCurrency(token.price ?? 0)}
                        </p>
                      </div>
                    )}
                  </div>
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
