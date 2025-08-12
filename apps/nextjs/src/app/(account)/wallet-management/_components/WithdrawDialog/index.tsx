import { useEffect, useMemo, useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useQueryClient } from "@tanstack/react-query"
import {
  ArrowDown,
  CircleArrowUp,
  CircleCheckIcon,
  Search,
  Wallet as WalletIcon,
  XIcon,
} from "lucide-react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"

import { useCurrencyFormatter } from "@shotgun/hooks"
import { useSolNativeTransferMutation } from "@shotgun/hooks/execution"
import { useWalletBalances } from "~/hooks"

import WalletSelectDropdown from "~/app/swap/_components/WalletSelectDropdown"
import { parseInputValue } from "~/app/trade/spot/_components/BuySellWidget/utils"
import Loader from "~/components/Loader"
import { Button, Image, Input, Separator } from "~/components/ui"
import { buttonVariants } from "~/components/ui/Button"
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/Dialog"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "~/components/ui/Form"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { Wallet } from "@shotgun/types/account"
import { BlockchainRes } from "@shotgun/types/execution"
import { formatAddress } from "@shotgun/utils/format"
import { useAccountStore } from "@shotgun/zustand"

import { executionApiBaseUrl } from "~/constants"
import WalletSelectPopover from "./WalletSelectPopover"

const SOL_FEE = 0.000005 // 5000 lamports

type WithdrawFormValues = {
  to_address: string
  amount: string
}

type Props = {
  wallet: Wallet
  icon?: boolean
}

const WithdrawDialog = ({ wallet, icon = false }: Props) => {
  const [isOpen, setIsOpen] = useState(false)
  const [confirmation, setConfirmation] = useState(false)
  const [isValidating, setIsValidating] = useState(false)
  const [isWithdrawing, setIsWithdrawing] = useState(false)

  const [toWallet, setToWallet] = useState("")
  const [fromWallet, setFromWallet] = useState(wallet.address)

  const { formatCurrency } = useCurrencyFormatter()

  const activeWallets = useAccountStore((s) => s.activeWallets)

  const solNativeTransferMutation = useSolNativeTransferMutation(executionApiBaseUrl)
  const queryClient = useQueryClient()
  const { totalSolAmount, solValue } = useWalletBalances(fromWallet)

  const withdrawSchema = useMemo(
    () =>
      z.object({
        to_address: z
          .string()
          .trim()
          .min(1, "Address is required")
          .refine(
            (address) => /^([1-9A-HJ-NP-Za-km-z]{32,44})$/.test(address),
            "Invalid Solana address"
          ),
        amount: z
          .string()
          .trim()
          .min(1, "Amount is required")
          .refine((v) => Number(v) > 0, "Amount must be greater than 0")
          .refine(
            (v) => Number(v) <= Number(totalSolAmount),
            "Amount must be less than or equal to your balance"
          ),
      }),
    [totalSolAmount]
  )

  const form = useForm<WithdrawFormValues>({
    resolver: zodResolver(withdrawSchema),
    mode: "onChange",
    criteriaMode: "all",
    defaultValues: {
      to_address: "",
      amount: "",
    },
  })

  const { isSubmitted, touchedFields } = form.formState

  // Re-validate when balance or source wallet changes
  useEffect(() => {
    void form.trigger(["amount", "to_address"])
  }, [form, totalSolAmount, fromWallet])

  const onSubmit = (values: WithdrawFormValues) => {
    try {
      setIsValidating(true)

      setTimeout(() => {
        setIsValidating(false)
      }, 2000)
    } catch {
      console.log(values)
    }
  }

  const handleWithdraw = () => {
    if (!confirmation) {
      setConfirmation(true)
      return
    }

    setIsWithdrawing(true)

    if (Number(form.getValues("amount")) <= 0) {
      toast.error("Amount must be greater than 0")
      setIsWithdrawing(false)
      return
    } else if (Number(form.getValues("amount")) > totalSolAmount) {
      toast.error("Amount must be less than or equal to your balance")
      setIsWithdrawing(false)
      return
    }

    const amount = form.getValues("amount")
    const receiverAddress = form.getValues("to_address")

    const refetchBalances = async () => {
      for (let i = 0; i < 10; i++) {
        await queryClient
          .invalidateQueries({
            queryKey: ["wallet-token-balances"],
            exact: false,
          })
          .then(() => {
            console.log(`[REFETCHING] wallet-token-balances (${i + 1}/10)`)
          })

        if (i < 9) {
          await new Promise((resolve) => setTimeout(resolve, 2000))
        }
      }
    }

    // TODO: promise toaster
    try {
      solNativeTransferMutation.mutate(
        {
          wallet_address: fromWallet,
          to_address: receiverAddress,
          sol_amount_in: (Number(amount) - SOL_FEE).toString(),
        },
        {
          onSuccess: (data) => {
            successToast(data, receiverAddress, Number(amount))
            void refetchBalances()
            setIsWithdrawing(false)
            setIsOpen(false)
          },
          onError: (error) => {
            console.log(error)
            toast.error("Transaction failed")
          },
          onSettled: () => {
            form.reset()
            setConfirmation(false)
            setFromWallet(wallet.address)
            setToWallet("")
          },
        }
      )
    } catch (error) {
      console.log(error)
    }
  }

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        setIsOpen(open)
        if (!open) {
          form.reset()
          setConfirmation(false)
          setToWallet("")
          setIsValidating(false)
          setIsWithdrawing(false)
          setFromWallet(wallet.address)
        }
      }}
    >
      {icon ? (
        <Tooltip>
          <TooltipTrigger asChild>
            <DialogTrigger className={buttonVariants({ variant: "ghost", size: "icon" })}>
              <CircleArrowUp size={16} className="stroke-foreground-tertiary" />
            </DialogTrigger>
          </TooltipTrigger>

          <TooltipContent>Withdraw</TooltipContent>
        </Tooltip>
      ) : (
        <DialogTrigger asChild>
          <Button>Withdraw</Button>
        </DialogTrigger>
      )}

      <DialogContent width="md">
        <DialogHeader>
          <DialogTitle>Withdraw</DialogTitle>
        </DialogHeader>
        <DialogBody className="gap-4">
          <div className="flex items-center justify-between">
            <p>From</p>

            <WalletSelectDropdown
              wallet={fromWallet}
              setSelectedWallet={(wallet) => setFromWallet(wallet)}
            />
          </div>
          {confirmation && activeWallets.length > 0 && toWallet ? (
            <>
              <div className="text-center">
                <p className="mb-3 text-base">({formatAddress(wallet.address)}) sending</p>
                <p className="mb-1 text-2xl font-semibold">{form.getValues("amount")} SOL</p>
              </div>

              <Separator className="my-4" />

              <div className="space-y-2">
                <div className="flex justify-between">
                  <p className="text-foreground-tertiary">Recipient</p>
                  <p>{formatAddress(form.getValues("to_address"))}</p>
                </div>
                <div className="flex justify-between">
                  <p className="text-foreground-tertiary">Network</p>
                  <p>SOLANA</p>
                </div>
                <div className="flex justify-between">
                  <p className="text-foreground-tertiary">Fee</p>
                  <p>{SOL_FEE} SOL</p>
                </div>
              </div>
            </>
          ) : (
            <>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)}>
                  <FormField
                    control={form.control}
                    name="amount"
                    render={({ field }) => (
                      <FormItem>
                        <section className="rounded-xl border p-4">
                          <div className="mb-3 flex items-center justify-between">
                            <FormLabel className="text-xs font-semibold">Sending</FormLabel>

                            {activeWallets.length > 0 && (
                              <div className="flex items-center gap-3">
                                <div className="flex items-center gap-1">
                                  <WalletIcon className="stroke-foreground-tertiary size-3" />
                                  <p className="text-foreground-tertiary">{totalSolAmount} SOL</p>
                                </div>

                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      form.setValue(
                                        "amount",
                                        parseInputValue((totalSolAmount / 2).toString(), 9),
                                        {
                                          shouldDirty: true,
                                          shouldTouch: true,
                                          shouldValidate: true,
                                        }
                                      )
                                    }
                                    className="bg-input rounded-md px-2 py-1 hover:bg-white/10"
                                  >
                                    HALF
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      form.setValue(
                                        "amount",
                                        parseInputValue(totalSolAmount.toString(), 9),
                                        {
                                          shouldDirty: true,
                                          shouldTouch: true,
                                          shouldValidate: true,
                                        }
                                      )
                                    }
                                    className="bg-input rounded-md px-2 py-1 hover:bg-white/10"
                                  >
                                    MAX
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>

                          <div className="flex items-center justify-between">
                            {
                              <>
                                <div className="flex items-center gap-2">
                                  <Image
                                    src="/Solana.svg"
                                    alt=""
                                    className="size-6 shrink-0 rounded-full border"
                                  />
                                  SOL
                                </div>
                                <div>
                                  <FormControl>
                                    <Input
                                      {...field}
                                      type="text"
                                      inputMode="numeric"
                                      pattern="[0-9]*[.,]?[0-9]*"
                                      max={totalSolAmount}
                                      placeholder="0.00"
                                      className="border-none hover:bg-transparent!"
                                      inputClassname="text-3xl px-0 text-right"
                                      onChange={(e) =>
                                        field.onChange(parseInputValue(e.target.value, 9))
                                      }
                                    />
                                  </FormControl>
                                  <p className="text-foreground-tertiary mt-2 text-end text-xs">
                                    {formatCurrency(Number(field.value) * solValue)}
                                  </p>
                                  {(touchedFields.amount || isSubmitted) && <FormMessage />}
                                </div>
                              </>
                            }
                          </div>
                        </section>
                      </FormItem>
                    )}
                  />

                  <div className="bg-background border-muted mx-auto my-4 grid size-9 shrink-0 place-content-center rounded-full border-2 hover:bg-white/10">
                    <ArrowDown className="stroke-text-secondary size-4" />
                  </div>

                  <FormField
                    control={form.control}
                    name="to_address"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>To</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            prefix={<Search size={16} />}
                            inputSize="large"
                            inputClassname="items-center"
                            placeholder="Paste or Select Receiver Address"
                            disabled={isValidating}
                            suffix={
                              <WalletSelectPopover
                                walletAddress={fromWallet}
                                onSubmit={(wallet) => {
                                  setToWallet(wallet.address)
                                  form.setValue("to_address", wallet.address, {
                                    shouldDirty: true,
                                    shouldTouch: true,
                                    shouldValidate: true,
                                  })
                                }}
                              />
                            }
                          />
                        </FormControl>

                        {isSubmitted && <FormMessage />}
                      </FormItem>
                    )}
                  />
                </form>
              </Form>
            </>
          )}
        </DialogBody>

        <DialogFooter>
          {confirmation && (
            <Button variant="outline" className="w-full" onClick={() => setConfirmation(false)}>
              Back
            </Button>
          )}
          <Button
            className="w-full gap-2"
            disabled={isWithdrawing || !form.formState.isValid}
            onClick={handleWithdraw}
          >
            {isWithdrawing ? <Loader size={16} /> : <CircleArrowUp size={16} />} Withdraw
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function successToast(
  data: {
    transaction_hash: string
    blockchain_res: BlockchainRes | null
  },
  senderAddress: string,
  amount: number
) {
  return toast.custom((t) => (
    <div className="realtive bg-background text-foreground w-full space-y-2 rounded-md border px-4 py-3 shadow-lg sm:w-[var(--width)]">
      <div className="flex justify-between">
        <div className="space-y-2">
          <p className="text-base font-semibold">Transaction Successful</p>
          <p className="text-foreground-tertiary">
            Successfully sent {amount} SOL to {formatAddress(senderAddress)}
          </p>
        </div>
        <Button
          variant="ghost"
          className="group -my-1.5 -me-2 size-8 shrink-0 p-0 hover:bg-transparent"
          onClick={() => toast.dismiss(t)}
          aria-label="Close banner"
        >
          <XIcon
            size={16}
            className="opacity-60 transition-opacity group-hover:opacity-100"
            aria-hidden="true"
          />
        </Button>
      </div>
      <div className="flex items-center gap-1">
        <CircleCheckIcon className="stroke-positive mt-0.5 shrink-0" size={16} aria-hidden="true" />
        <a
          target="_blank"
          rel="noreferrer noopener"
          href={`https://solscan.io/tx/${data.transaction_hash}`}
          className="text-foreground-tertiary underline!"
        >
          View Transaction
        </a>
      </div>
    </div>
  ))
}
export default WithdrawDialog
