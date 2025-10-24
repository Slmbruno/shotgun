import React, { useCallback, useEffect, useMemo, useRef, useState } from "react"
import Image from "next/image"
import { usePreserveInputCaretPosition } from "@react-awesome/use-preserve-input-caret-position"
import { createClient, Execute, getClient, MAINNET_RELAY_API } from "@reservoir0x/relay-sdk"
import { adaptSolanaWallet } from "@reservoir0x/relay-svm-wallet-adapter"
import { Connection, VersionedTransaction } from "@solana/web3.js"
import { ArrowDown, Wallet } from "lucide-react"
import { toast } from "sonner"

import { useSolPrice } from "@shotgun/hooks"

import { parseInputValue } from "../../spot/_components/BuySellWidget/utils"
import useWalletDataClient from "../../spot/_components/useWalletData"
import WalletSelectDropdown from "~/app/swap/_components/WalletSelectDropdown"
import { Button, Input } from "~/components/ui"
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/Dialog"

import { useAccountStore } from "@shotgun/zustand"

import { executionApiBaseUrl, solanaApiBaseUrl } from "~/constants"
import { env } from "~/env"
import { useHyperliquidStore } from "../hyperliquid-store"

const SOL_CHAIN_ID = 792703809
const HYPERLIQUID_CHAIN_ID = 1337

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

const MIN_DEPOSIT = 15
const TOAST_ID = { id: "deposit-dialog" }
const connection = new Connection(env.NEXT_PUBLIC_SOLANA_RPC_URL, "confirmed")

const DepositUSDCDialog = ({ manage }: { manage?: boolean }) => {
  const [fromAmount, setFromAmount] = useState("")
  const [toAmount, setToAmount] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [isQuoteReady, setIsQuoteReady] = useState(false)
  const [quotes, setQuotes] = useState<Execute[]>([])
  const [countdown, setCountdown] = useState<number | null>(null)
  const [open, setOpen] = useState(false)

  const { spotWallets, perpsWallet, balancesByWallet } = useWalletDataClient()
  const [selectedWallet, setSelectedWallet] = useState<string | undefined>(
    spotWallets[0]?.address ?? undefined
  )
  const solPrice = useSolPrice(solanaApiBaseUrl)

  const authToken = useAccountStore((s) => s.authToken ?? "")

  const fromUSD = useMemo(() => {
    if (quotes.length === 0) return (Number(fromAmount) * (solPrice.data?.price ?? 0)).toFixed(2)

    return Number(quotes[quotes.length - 1]?.details?.currencyIn?.amountUsd || 0).toFixed(2)
  }, [fromAmount, quotes, solPrice.data?.price])

  const toUSD = useMemo(() => {
    if (quotes.length === 0) return Number(toAmount).toFixed(2)

    return Number(quotes[quotes.length - 1]?.details?.currencyOut?.amountUsd || 0).toFixed(2)
  }, [quotes, toAmount])

  const quoteTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const autoQuoteRef = useRef<NodeJS.Timeout | null>(null)
  const fromInputRef = useRef<HTMLInputElement>(null)
  const toInputRef = useRef<HTMLInputElement>(null)

  usePreserveInputCaretPosition(fromInputRef.current, { delimiters: ["."] })
  usePreserveInputCaretPosition(toInputRef.current, { delimiters: ["."] })

  const webData2 = useHyperliquidStore((state) => state.webData2)

  const usdcBalance = webData2?.clearinghouseState.withdrawable

  const solBalance = useMemo(() => {
    if (!selectedWallet) return 0

    return balancesByWallet[selectedWallet]?.solAmount ?? 0
  }, [balancesByWallet, selectedWallet])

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

  // Start countdown when quotes are received
  useEffect(() => {
    if (quotes.length > 0 && countdown === null) {
      setIsQuoteReady(true)
      setCountdown(15)
    }
  }, [quotes])

  // Auto-quote effect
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
    if (
      !fromAmount ||
      !toAmount ||
      !selectedWallet ||
      Number(fromAmount) <= 0 ||
      Number(toAmount) <= 0 ||
      Number(toAmount) < MIN_DEPOSIT
    )
      return

    setQuoteTimeout()

    setIsLoading(true)

    try {
      const quoteArray: Execute[] = []

      const res = await getClient().actions.getQuote({
        user: selectedWallet,
        recipient: perpsWallet?.address,
        chainId: SOL_CHAIN_ID,
        toChainId: HYPERLIQUID_CHAIN_ID,
        currency: "11111111111111111111111111111111",
        toCurrency: "0x00000000000000000000000000000000",
        amount: (Number(fromAmount) * 1e9).toString(),
        tradeType: "EXACT_INPUT",
        options: {
          useExternalLiquidity: false,
          refundTo: selectedWallet,
          slippageTolerance: "150",
        },
      })

      quoteArray.push(res)

      if (quoteArray.length === 0 || quoteArray.some((quote) => !quote.details)) {
        throw Error("Failed to get quote, please try again")
      }

      const quote = quoteArray[quoteArray.length - 1]
      const quoteInAmount = quote?.details?.currencyIn?.amountFormatted
      const quoteOutAmount = quote?.details?.currencyOut?.amountFormatted

      if (quoteOutAmount && MIN_DEPOSIT > Number(quoteOutAmount)) {
        throw Error(`Minimum deposit is ${MIN_DEPOSIT} USDC`)
      }

      resetQuoteTimeout()

      setQuotes(quoteArray)
      setFromAmount((prev) => (prev !== quoteInAmount ? (quoteInAmount ?? "") : prev))
      setToAmount((prev) => (prev !== quoteOutAmount ? (quoteOutAmount ?? "") : prev))

      toast.success("Quote received", TOAST_ID)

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
  }, [fromAmount, toAmount, selectedWallet, perpsWallet?.address])

  const handleFromAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isQuoteReady) resetQuote()
    let newValue = e.target.value

    if (Number(newValue) > solBalance) {
      newValue = solBalance.toString()
    }

    const newSolAmount = parseInputValue(newValue, 9)
    const newUsdcAmount = parseInputValue(
      (Number(newSolAmount) * (solPrice.data?.price ?? 0)).toString(),
      6
    )
    setFromAmount(newSolAmount)
    setToAmount(newUsdcAmount)
  }

  const handleToAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isQuoteReady) resetQuote()

    const newUsdcAmount = parseInputValue(e.target.value, 6)
    const newSolAmount = parseInputValue(
      (Number(newUsdcAmount) / (solPrice.data?.price ?? 0)).toString(),
      9
    )

    setFromAmount(newSolAmount)
    setToAmount(newUsdcAmount)

    autoQuoteRef.current = setTimeout(() => {
      if (newSolAmount && newUsdcAmount) {
        void getQuote()
      }
    }, 500)
  }

  const onClose = (close: boolean) => {
    resetQuote()
    setFromAmount("")
    setToAmount("")
    setSelectedWallet(spotWallets[0]?.address ?? undefined)
    setOpen(close)
  }

  const execute = async () => {
    const perpsWalletAddress = perpsWallet?.address

    if (!fromAmount || !toAmount || !selectedWallet || !perpsWalletAddress) return

    setIsLoading(true)
    setCountdown(null)

    try {
      let countdown = 60

      resetQuoteTimeout()

      toast.loading(`Bridging (${countdown}s)`, TOAST_ID)

      quoteTimeoutRef.current = setInterval(() => {
        if (--countdown >= 0) {
          toast.loading(`Bridging (${countdown}s)`, TOAST_ID)
        } else if (quoteTimeoutRef.current) {
          clearInterval(quoteTimeoutRef.current)
          quoteTimeoutRef.current = null
        }
      }, 1000)

      const quote = quotes[quotes.length - 1]

      if (!quote) return

      async function signAndSendTransaction(
        transaction: VersionedTransaction,
        walletAddress: string
      ) {
        const url = new URL(`${executionApiBaseUrl}/users/me/sign_and_submit`)

        url.searchParams.set("wallet_address", walletAddress)
        url.searchParams.set(
          "b64_transaction",
          Buffer.from(transaction.serialize()).toString("base64")
        )

        const res = await fetch(url, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            accept: "application/json",
            Authorization: `Bearer ${authToken}`,
          },
        })

        const signature = (await res.json()) as string

        return { signature }
      }

      await getClient().actions.execute({
        quote,
        wallet: adaptSolanaWallet(selectedWallet, SOL_CHAIN_ID, connection, (transaction) =>
          signAndSendTransaction(transaction, selectedWallet)
        ),
        onProgress: () => {},
      })

      resetQuoteTimeout()

      toast.success("USDC sent to Hyperliquid!", { ...TOAST_ID, duration: 10000 })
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
        <Button variant="default" size={manage ? "sm" : "default"}>
          {manage ? "Deposit" : "Add Funds"}
        </Button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Funds</DialogTitle>
          <DialogDescription className="text-start">
            Deposit USDC to your account to start trading.
          </DialogDescription>
        </DialogHeader>

        <DialogBody className="flex flex-col gap-2">
          <p className="text-foreground-tertiary text-sm">
            Exchange Native Solana for USDC on Hyperliquid. The minimum deposit is{" "}
            <span className="font-bold">{MIN_DEPOSIT}</span> USDC.
          </p>

          <div className="flex items-center justify-between gap-10">
            <p className="whitespace-nowrap">From wallet</p>

            <WalletSelectDropdown
              wallet={selectedWallet ?? ""}
              setSelectedWallet={(wallet) => setSelectedWallet(wallet)}
            />
          </div>

          <div className="border-input bg-border-secondary/20 flex flex-col gap-2 rounded-md border p-3">
            <div className="flex items-center justify-between">
              <div className="text-foreground-tertiary text-xs">Convert</div>
              <div className="text-foreground-tertiary flex items-center gap-1 text-xs">
                <Wallet size={12} />
                <p className="text-foreground">{solBalance}</p>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      handleFromAmountChange({
                        target: { value: (Number(solBalance) / 2).toString() },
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
                        target: { value: solBalance.toString() },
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
                  value={fromAmount}
                  onChange={handleFromAmountChange}
                  placeholder="0.0"
                  className="flex-1 border-none hover:bg-transparent!"
                  inputClassname="text-xl text-foreground font-medium px-0"
                />
                <p className="text-foreground-tertiary text-xs">≈ ${fromUSD}</p>
              </div>

              <div className="flex items-center justify-end gap-2 overflow-hidden">
                <Image src={"/Solana.svg"} alt="" width={20} height={20} />{" "}
                <div className="text-foreground-tertiary text-lg">SOL</div>
              </div>
            </div>
          </div>

          <div className="mx-auto grid size-10 place-content-center rounded-full">
            <ArrowDown className="stroke-foreground-tertiary size-4" />
          </div>

          <div className="border-input bg-border-secondary/20 flex flex-col gap-2 rounded-md border p-3">
            <div className="flex items-center justify-between">
              <div className="text-foreground-tertiary text-xs">To</div>
              <div className="text-foreground-tertiary flex items-center gap-1 text-xs">
                <Wallet size={12} />
                <p className="text-foreground">{usdcBalance}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <Input
                  ref={toInputRef}
                  value={toAmount}
                  onChange={handleToAmountChange}
                  placeholder="0.0"
                  className="flex-1 border-none hover:bg-transparent!"
                  inputClassname="text-xl text-foreground font-medium px-0"
                />
                <p className="text-foreground-tertiary text-xs">≈ ${toUSD}</p>
              </div>

              <div className="flex items-center justify-end gap-2 overflow-hidden">
                <Image src={"/usdc-hyperliquid.svg"} alt="" width={20} height={20} />{" "}
                <div className="text-foreground-tertiary text-lg">{"USDC"}</div>
              </div>
            </div>
          </div>
        </DialogBody>

        <DialogFooter>
          <Button
            className="w-full"
            onClick={isQuoteReady ? execute : getQuote}
            disabled={!fromAmount || !toAmount || isLoading || !isQuoteReady}
          >
            {isLoading
              ? "Loading..."
              : isQuoteReady && countdown !== null
                ? `Confirm (${countdown}s)`
                : "Confirm"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default DepositUSDCDialog
