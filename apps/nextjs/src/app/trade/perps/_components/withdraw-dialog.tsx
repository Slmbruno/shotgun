import React, { useCallback, useEffect, useMemo, useRef, useState } from "react"
import Image from "next/image"
import * as hl from "@nktkas/hyperliquid"
import { usePreserveInputCaretPosition } from "@react-awesome/use-preserve-input-caret-position"
import { createClient, Execute, getClient, MAINNET_RELAY_API } from "@reservoir0x/relay-sdk"
import { useQuery } from "@tanstack/react-query"
import { ArrowDown, CircleArrowUp, Wallet } from "lucide-react"
import { toast } from "sonner"
import { privateKeyToAccount } from "viem/accounts"

import { useHyperliquidPrivateKey } from "../_hooks"

import { parseInputValue } from "../../spot/_components/BuySellWidget/utils"
import useWalletDataClient from "../../spot/_components/useWalletData"
import WalletSelectPopover from "~/app/(account)/wallet-management/_components/WithdrawDialog/WalletSelectPopover"
import { Button, Input } from "~/components/ui"
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/Dialog"

import { solanaApiBaseUrl } from "~/constants"
import { useHyperliquidStore } from "../hyperliquid-store"
import { httpTransport } from "../utils"

const SOL_CHAIN_ID = 792703809
const ARBITRUM_CHAIN_ID = 42161
const HYPERLIQUID_CHAIN_ID = 1337

const USDC_HYPERLIQUID_ADDRESS = "0xaf88d065e77c8cc2239327c5edb3a432268e5831"
const USDC_SOLANA_ADDRESS = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v"

const TOAST_ID = { id: "withdraw-dialog" }

createClient({
  baseApiUrl: MAINNET_RELAY_API,
  source: "shotgun.fun",
  chains: [
    {
      id: SOL_CHAIN_ID,
      name: "solana",
      displayName: "Solana",
      httpRpcUrl: "https://api.mainnet-beta.solana.com",
      wsRpcUrl: "",
      explorerUrl: "https://solscan.io",
    },
    {
      id: HYPERLIQUID_CHAIN_ID,
      name: "hyperliquid",
      displayName: "Hyperliquid",
      httpRpcUrl: "https://api.hyperliquid.xyz",
      wsRpcUrl: "",
      explorerUrl: "https://app.hyperliquid.xyz/explorer",
    },
  ],
})

export const useUSDCSolPrice = () => {
  return useQuery({
    queryKey: ["usdc-sol-price"],
    queryFn: async () => {
      const res = await fetch(
        `${solanaApiBaseUrl}/solana/tokens/EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v/price?price_change=false`
      )
      return (await res.json()) as { price: number }
    },
  })
}

const HYPERLIQUID_FEE = 1

const WithdrawUSDCDialog = () => {
  const { perpsWallet } = useWalletDataClient()
  const [fromAmount, setFromAmount] = useState("")
  const [toAmount, setToAmount] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [isQuoteReady, setIsQuoteReady] = useState(false)
  const [quotes, setQuotes] = useState<Execute[]>([])
  const [countdown, setCountdown] = useState<number | null>(null)
  const [open, setOpen] = useState(false)
  const [destinationAddress, setDestinationAddress] = useState<string | undefined>(undefined)
  const quoteTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const autoQuoteRef = useRef<NodeJS.Timeout | null>(null)
  const fromInputRef = useRef<HTMLInputElement>(null)
  const toInputRef = useRef<HTMLInputElement>(null)

  usePreserveInputCaretPosition(fromInputRef.current, { delimiters: ["."] })
  usePreserveInputCaretPosition(toInputRef.current, { delimiters: ["."] })

  const webData2 = useHyperliquidStore((state) => state.webData2)

  const usdcBalance = webData2?.clearinghouseState.withdrawable
  const hyper = useHyperliquidPrivateKey()

  const { data: usdcSolPrice } = useUSDCSolPrice()

  const toAmountUSD = useMemo(() => {
    if (quotes.length === 0) return (Number(fromAmount) / (usdcSolPrice?.price ?? 0)).toFixed(2)

    return (
      Number(quotes[quotes.length - 1]?.details?.currencyOut?.amountUsd) - HYPERLIQUID_FEE
    ).toFixed(2)
  }, [quotes, usdcSolPrice?.price, fromAmount])

  useEffect(() => {
    if (countdown === null) return

    // Get next quote when countdown is 0
    if (countdown === 0) {
      setIsLoading(true)
      setIsQuoteReady(false)
      void getQuote()
      return
    }

    const timer = setTimeout(() => {
      setCountdown(countdown - 1)
    }, 1000)

    return () => clearTimeout(timer)
  }, [countdown])

  useEffect(() => {
    if (quotes.length > 0 && countdown === null) {
      setIsQuoteReady(true)
      setCountdown(15)
    }
  }, [quotes])

  useEffect(() => {
    if (isQuoteReady) {
      setCountdown(null)
    }

    autoQuoteRef.current = setTimeout(() => {
      if (isQuoteReady) return

      void getQuote()
    }, 700)

    return () => {
      if (autoQuoteRef.current) {
        clearTimeout(autoQuoteRef.current)
      }
    }
  }, [fromAmount, toAmount, isQuoteReady])

  const setQuoteTimeout = () => {
    // Quotes are valid for 30s, after that it can go stale
    // https://docs.relay.link/how-it-works/the-reservoir-relayer#quote-execution-flow%3A
    let timeout = 30

    if (quoteTimeoutRef.current) {
      clearInterval(quoteTimeoutRef.current)
    }

    toast.loading(`Attempting to get quote... (${timeout}s)`, TOAST_ID)

    quoteTimeoutRef.current = setInterval(() => {
      if (--timeout >= 0) {
        toast.loading(`Attempting to get quote... (${timeout}s)`, TOAST_ID)
        return
      }

      if (quoteTimeoutRef.current) {
        clearInterval(quoteTimeoutRef.current)
      }

      toast.error("Failed to get quote, please try again", TOAST_ID)
    }, 1000)
  }

  function resetQuoteTimeout() {
    if (quoteTimeoutRef.current) {
      clearInterval(quoteTimeoutRef.current)
      quoteTimeoutRef.current = null
    }
  }

  function resetQuote() {
    setIsQuoteReady(false)
    setQuotes([])
    setCountdown(null)
  }

  const getQuote = useCallback(async () => {
    const hyperliquidAddress = perpsWallet?.address

    if (
      !fromAmount ||
      !hyperliquidAddress ||
      !toAmount ||
      !destinationAddress ||
      Number(fromAmount) <= 0 ||
      Number(toAmount) <= 0
    )
      return

    setQuoteTimeout()

    setIsLoading(true)

    try {
      const quote = await getClient().actions.getQuote({
        user: hyperliquidAddress,
        recipient: destinationAddress,
        chainId: ARBITRUM_CHAIN_ID,
        toChainId: SOL_CHAIN_ID,
        currency: USDC_HYPERLIQUID_ADDRESS,
        toCurrency: USDC_SOLANA_ADDRESS, // USDC - SOL
        amount: (Number(fromAmount) * 1e6).toString(), // Convert to lamports
        tradeType: "EXACT_INPUT",
        options: {
          useDepositAddress: true,
          refundTo: hyperliquidAddress,
        },
      })

      if (!quote.details) {
        const errorMessage =
          "message" in quote ? (quote.message as string) : "Failed to get quote, please try again"

        toast.error(errorMessage, TOAST_ID)
        if (quoteTimeoutRef.current) {
          clearInterval(quoteTimeoutRef.current)
        }
        setCountdown(null)
        setIsQuoteReady(false)
        setIsLoading(false)
        return
      }

      const quoteOutAmount = quote.details.currencyOut?.amountFormatted

      toast.success("Quote received", TOAST_ID)

      setQuotes([quote])

      setToAmount(
        parseInputValue(
          quoteOutAmount ? (Number(quoteOutAmount) - HYPERLIQUID_FEE).toString() : "",
          6
        )
      )

      setIsQuoteReady(true)
      setCountdown(15)
    } catch (error) {
      resetQuoteTimeout()
      setIsQuoteReady(false)
      setCountdown(null)
      toast.error((error as Error).message, TOAST_ID)
    } finally {
      resetQuoteTimeout()
      setIsLoading(false)
    }
  }, [perpsWallet?.address, fromAmount, toAmount, destinationAddress])

  const handleFromAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isQuoteReady) resetQuote()

    let newValue = e.target.value

    if (Number(newValue) > Number(usdcBalance)) {
      newValue = usdcBalance?.toString() ?? ""
    }

    const newFromAmount = parseInputValue(newValue, 6)
    const newToAmount = parseInputValue(
      (Number(newFromAmount) / (usdcSolPrice?.price ?? 0)).toString(),
      6
    )

    setFromAmount(newFromAmount)
    setToAmount(newToAmount)
  }

  const handleToAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isQuoteReady) resetQuote()

    const newToAmount = parseInputValue(e.target.value, 6)
    const newFromAmount = parseInputValue(
      (Number(newToAmount) * (usdcSolPrice?.price ?? 0)).toString(),
      6
    )

    setFromAmount(newFromAmount)
    setToAmount(newToAmount)

    autoQuoteRef.current = setTimeout(() => {
      if (newFromAmount && newToAmount) {
        void getQuote()
      }
    }, 500)
  }

  const onClose = (close: boolean) => {
    resetQuote()
    setFromAmount("")
    setToAmount("")
    setOpen(close)
  }

  const execute = async () => {
    const perpsWalletAddress = perpsWallet?.address

    if (!fromAmount || !toAmount || !destinationAddress || !perpsWalletAddress || !hyper.data)
      return

    setIsLoading(true)
    setCountdown(null)

    try {
      let countdown = 15

      if (quoteTimeoutRef.current) {
        clearInterval(quoteTimeoutRef.current)
        quoteTimeoutRef.current = null
      }

      quoteTimeoutRef.current = setInterval(() => {
        countdown--
        if (countdown >= 0) {
          toast.loading(`Withdrawing... (${countdown}s)`, TOAST_ID)
        } else {
          throw new Error("Timed out while trying to initiate withdrawal")
        }
      }, 1000)

      const depositAddress = quotes[0]?.steps[0]?.depositAddress

      if (!depositAddress) {
        throw new Error("Could not find deposit address")
      }

      const client = new hl.ExchangeClient({
        wallet: privateKeyToAccount(hyper.data),
        transport: httpTransport,
      })

      await client.withdraw3({
        destination: depositAddress as `0x${string}`,
        amount: Number(fromAmount).toString(),
      })

      resetQuoteTimeout()

      toast.success("Withdrawal initiated. Funds may take 5 minutes to arrive.", TOAST_ID)

      return
    } catch (error) {
      if (quoteTimeoutRef.current) {
        clearInterval(quoteTimeoutRef.current)
      }
      toast.error((error as Error).message, TOAST_ID)
    } finally {
      setIsLoading(false)
      resetQuoteTimeout()
      onClose(true)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon">
          <CircleArrowUp size={16} className="stroke-foreground-tertiary" />
        </Button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Withdraw</DialogTitle>
        </DialogHeader>

        <DialogBody className="flex flex-col gap-2">
          <p className="text-foreground-tertiary text-xs">
            Hyperliquid takes a fixed 1$ fee on withdrawals
          </p>
          <div className="border-input bg-card flex flex-col gap-2 rounded-md border p-3">
            <div className="flex items-center justify-between">
              <div className="text-foreground-tertiary text-xs">Withdraw</div>
              <div className="text-foreground-tertiary flex items-center gap-1 text-xs">
                <Wallet size={12} />
                <p className="text-foreground">{usdcBalance}</p>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      handleFromAmountChange({
                        target: { value: (Number(usdcBalance) / 2).toString() },
                      } as React.ChangeEvent<HTMLInputElement>)
                    }
                    className="bg-input rounded-md px-2 py-1 hover:bg-white/10"
                  >
                    HALF
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleFromAmountChange({
                        target: { value: usdcBalance?.toString() ?? "" },
                      } as React.ChangeEvent<HTMLInputElement>)
                    }
                    className="bg-input rounded-md px-2 py-1 hover:bg-white/10"
                  >
                    MAX
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <Input
                  ref={fromInputRef}
                  type="text"
                  inputMode="decimal"
                  value={fromAmount}
                  onChange={handleFromAmountChange}
                  placeholder="0.0"
                  className="flex-1 border-none hover:bg-transparent!"
                  inputClassname="text-xl text-foreground font-medium px-0"
                />
                <p className="text-foreground-tertiary text-xs">
                  ≈ ${Number(fromAmount).toFixed(2)}
                </p>
              </div>

              <div className="flex items-center justify-end gap-2 overflow-hidden">
                <Image src="/usdc-hyperliquid.svg" alt="" width={20} height={20} />{" "}
                <div className="text-foreground-tertiary text-lg">{"USDC"}</div>
              </div>
            </div>
          </div>

          <div className="hover:bg-accent mx-auto grid size-10 place-content-center rounded-full">
            <ArrowDown className="stroke-foreground-tertiary size-4" />
          </div>

          <div>
            <p>Destination Address</p>
            <Input
              value={destinationAddress ?? ""}
              prefix={<Wallet size={16} />}
              inputSize="large"
              inputClassname="items-center"
              onChange={(e) => setDestinationAddress(e.target.value)}
              placeholder="Paste or choose destination wallet"
              suffix={
                <WalletSelectPopover
                  walletAddress={destinationAddress ?? ""}
                  onSubmit={(wallet) => setDestinationAddress(wallet.address)}
                />
              }
            />
          </div>

          <div className="border-input bg-card flex flex-col gap-2 rounded-md border p-3">
            <div className="text-foreground-tertiary text-xs">To</div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <Input
                  ref={toInputRef}
                  type="text"
                  inputMode="decimal"
                  value={toAmount}
                  onChange={handleToAmountChange}
                  placeholder="0.0"
                  className="flex-1 border-none hover:bg-transparent!"
                  inputClassname="text-xl text-foreground font-medium px-0"
                />
                <p className="text-foreground-tertiary text-xs">≈ ${toAmountUSD}</p>
              </div>

              <div className="flex items-center justify-end gap-2 overflow-hidden">
                <Image src="/usdc-solana.svg" alt="" width={20} height={20} />{" "}
                <div className="text-foreground-tertiary text-lg">{"USDC "}</div>
              </div>
            </div>
          </div>
        </DialogBody>

        <DialogFooter>
          <Button
            className="w-full"
            onClick={isQuoteReady ? execute : getQuote}
            disabled={!fromAmount || !toAmount || isLoading || !destinationAddress}
          >
            {isLoading
              ? "Loading..."
              : isQuoteReady && countdown !== null
                ? `Withdraw (${countdown}s)`
                : "Get Quote"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default WithdrawUSDCDialog
