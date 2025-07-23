import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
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

const formSchema = z.object({
  to_address: z
    .string()
    .trim()
    .min(1, "Address is required")
    .refine((address) => /^([1-9A-HJ-NP-Za-km-z]{32,44})$/.test(address), "Invalid Solana address"),
  amount: z.string(),
})

type Props = {
  wallet: Wallet
  icon?: boolean
}

const WithdrawDialog = ({ wallet, icon = false }: Props) => {
  const [isOpen, setIsOpen] = useState(false)
  const [isWithdrawing, setIsWithdrawing] = useState(false)
  const [confirmation, setConfirmation] = useState(false)

  const [selectedWallet, setSelectedWallet] = useState<string>(wallet.address)
  const [selectedReceiverWallet, setSelectedReceiverWallet] = useState<string>("")
  const [isValidating, setIsValidating] = useState(false)

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    mode: "onSubmit",
    defaultValues: {
      to_address: "",
      amount: "0.00",
    },
  })
  const { formatCurrency } = useCurrencyFormatter()

  const { isSubmitted, errors } = form.formState
  const activeWallets = useAccountStore((s) => s.activeWallets)

  const solNativeTransferMutation = useSolNativeTransferMutation(executionApiBaseUrl)

  const { totalSolAmount, solValue } = useWalletBalances(selectedWallet)

  const onSubmit = (values: z.infer<typeof formSchema>) => {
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

    waitingToast()

    const amount = form.getValues("amount")
    const receiverAddress = form.getValues("to_address")

    try {
      solNativeTransferMutation.mutate(
        {
          wallet_address: selectedWallet,
          to_address: receiverAddress,
          sol_amount_in: (Number(amount) - SOL_FEE).toString(),
        },
        {
          onSuccess: (data) => {
            successToast(data, receiverAddress, Number(amount))
            setIsWithdrawing(false)
            setIsOpen(false)
          },
          onError: () => {
            toast.error("Transaction failed")
          },
          onSettled: () => {
            form.reset()
            setConfirmation(false)
            setSelectedWallet(wallet.address)
            setSelectedReceiverWallet("")
          },
        }
      )
    } catch (error) {
      console.log(error)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      {icon ? (
        <Tooltip>
          <TooltipTrigger asChild>
            <DialogTrigger className={buttonVariants({ variant: "ghost", size: "icon" })}>
              <CircleArrowUp size={16} className="stroke-muted-foreground" />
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
              wallet={selectedWallet}
              setSelectedWallet={(wallet) => {
                setSelectedWallet(wallet)
              }}
            />
          </div>
          {confirmation && activeWallets.length > 0 && selectedReceiverWallet ? (
            <>
              <div className="text-center">
                <p className="mb-3 text-base">({formatAddress(wallet.address)}) sending</p>
                <p className="mb-1 text-2xl font-semibold">{form.getValues("amount")} SOL</p>
              </div>

              <Separator className="my-4" />

              <div className="space-y-2">
                <div className="flex justify-between">
                  <p className="text-muted-foreground">Recipient</p>
                  <p>{formatAddress(form.getValues("to_address"))}</p>
                </div>
                <div className="flex justify-between">
                  <p className="text-muted-foreground">Network</p>
                  <p>SOLANA</p>
                </div>
                <div className="flex justify-between">
                  <p className="text-muted-foreground">Fee</p>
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
                                  <WalletIcon className="stroke-muted-foreground size-3" />
                                  <p className="text-muted-foreground">{totalSolAmount} SOL</p>
                                </div>

                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      form.setValue(
                                        "amount",
                                        parseInputValue((totalSolAmount / 2).toString(), 9)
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
                                        parseInputValue(totalSolAmount.toString(), 9)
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
                                    src="https://assets.coingecko.com/coins/images/4128/standard/solana.png?1718769756"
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
                                  <p className="text-muted-foreground mt-2 text-end text-xs">
                                    {formatCurrency(Number(field.value) * solValue)}
                                  </p>
                                  <FormMessage />
                                </div>
                              </>
                            }
                          </div>
                        </section>
                      </FormItem>
                    )}
                  />

                  <button className="bg-background border-muted mx-auto my-4 grid size-9 shrink-0 place-content-center rounded-full border-2 hover:bg-white/10">
                    <ArrowDown className="stroke-text-secondary size-4" />
                  </button>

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
                            className={isSubmitted && !errors.to_address ? "border-green-300" : ""}
                            inputSize="large"
                            inputClassname="items-center"
                            placeholder="Paste or Select Receiver Address"
                            disabled={isValidating}
                            suffix={
                              <WalletSelectPopover
                                walletAddress={selectedWallet}
                                onSubmit={(wallet) => {
                                  setSelectedReceiverWallet(wallet.address)
                                  form.setValue("to_address", wallet.address)
                                }}
                              />
                            }
                          />
                        </FormControl>

                        {isSubmitted && (
                          <FormMessage
                            className={errors.to_address ? "text-red-500" : "text-green-300"}
                          >
                            {errors.to_address ? errors.to_address.message : "Valid Solana address"}
                          </FormMessage>
                        )}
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
            disabled={
              !selectedWallet ||
              Number(form.getValues("amount")) <= 0 ||
              isWithdrawing ||
              !form.getValues("to_address")
            }
            onClick={handleWithdraw}
          >
            {isWithdrawing ? <Loader size={16} /> : <CircleArrowUp size={16} />} Withdraw
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function waitingToast() {
  return toast.custom((t) => (
    <div className="realtive bg-background text-foreground w-full space-y-2 rounded-md border px-4 py-3 shadow-lg sm:w-[var(--width)]">
      <div className="flex justify-between">
        <p className="text-base font-semibold">Waiting for transaction to complete</p>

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
    </div>
  ))
}

function successToast(
  data: {
    transaction_hash: string
    blockchain_res: BlockchainRes
  },
  senderAddress: string,
  amount: number
) {
  return toast.custom((t) => (
    <div className="realtive bg-background text-foreground w-full space-y-2 rounded-md border px-4 py-3 shadow-lg sm:w-[var(--width)]">
      <div className="flex justify-between">
        <div className="space-y-2">
          <p className="text-base font-semibold">
            Transaction {data.blockchain_res.result.value[0].confirmationStatus}
          </p>
          <p className="text-muted-foreground">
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
          className="text-muted-foreground underline"
        >
          View Transaction
        </a>
      </div>
    </div>
  ))
}
export default WithdrawDialog
