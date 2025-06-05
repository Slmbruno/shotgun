import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { CircleCheckIcon, XIcon } from "lucide-react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"

import { useSolNativeTransferMutation } from "@shotgun/hooks/execution"
import { usePulsarApi, useSolTokenBalances } from "@shotgun/hooks/pulsar"

import Loader from "~/components/Loader"
import { Button, Image, Input, Separator } from "~/components/ui"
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

import { Wallet } from "@shotgun/types/account"
import { ChainKeys } from "@shotgun/types/chains"
import { BlockchainRes } from "@shotgun/types/execution"
import { cn } from "@shotgun/utils"
import { formatAddress } from "@shotgun/utils/format"
import { useAccountStore } from "@shotgun/zustand"

import { executionApiBaseUrl } from "~/constants"
import { env } from "~/env"
import WalletSelectPopover from "./WalletSelectPopover"

const SOL_FEE = 0.000005 // 5000 lamports

const formSchema = z.object({
  address: z
    .string()
    .trim()
    .min(1, "Address is required")
    .refine((address) => /^([1-9A-HJ-NP-Za-km-z]{32,44})$/.test(address), "Invalid Solana address"),
  amount: z.number().min(0, "Amount must be greater than 0"),
})

const WithdrawDialog = ({ wallet }: { wallet: Wallet }) => {
  const [isOpen, setIsOpen] = useState(false)
  const [isWithdrawing, setIsWithdrawing] = useState(false)
  const [confirmation, setConfirmation] = useState(false)

  const [selectedWallet, setSelectedWallet] = useState<Wallet | null>(wallet)
  const [isValidating, setIsValidating] = useState(false)

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    mode: "onSubmit",
    defaultValues: {
      address: "",
      amount: 0,
    },
  })

  const { isSubmitted, errors } = form.formState
  const activeWallets = useAccountStore((s) => s.activeWallets)

  const solNativeTransferMutation = useSolNativeTransferMutation(executionApiBaseUrl)

  const { data } = usePulsarApi(
    env.NEXT_PUBLIC_PULSAR_API_URL,
    wallet.address,
    [ChainKeys.SOLANA],
    env.NEXT_PUBLIC_PULSAR_AUTH_TOKEN
  )

  const { totalSolAmount } = useSolTokenBalances(data.tokens.stats)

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

    const senderAddress = form.getValues("address")
    const amount = form.getValues("amount")

    try {
      solNativeTransferMutation.mutate(
        {
          to_address: senderAddress,
          sol_amount_in: (amount - SOL_FEE).toString(),
          wallet_address: wallet.address,
        },
        {
          onSuccess: (data) => {
            successToast(data, senderAddress, amount)
            setIsWithdrawing(false)
            setIsOpen(false)
          },
          onError: () => {
            toast.error("Transaction failed")
          },
          onSettled: () => {
            form.reset()
            setConfirmation(false)
            setSelectedWallet(null)
          },
        }
      )
    } catch (error) {
      console.log(error)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button className="w-full" variant="outline">
          Withdraw
        </Button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Withdraw</DialogTitle>
        </DialogHeader>
        <DialogBody className="gap-4">
          {confirmation && activeWallets.length > 0 && selectedWallet ? (
            <>
              <div className="text-center">
                <p className="mb-3 text-base">({formatAddress(wallet.address)}) sending</p>
                <p className="mb-1 text-2xl font-semibold">{form.getValues("amount")} SOL</p>
              </div>

              <Separator className="my-4" />

              <div className="space-y-2">
                <div className="flex justify-between">
                  <p className="text-muted-foreground">Recipient</p>
                  <p>{formatAddress(form.getValues("address"))}</p>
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
                <form onSubmit={form.handleSubmit(onSubmit)} className="max-w-3xl space-y-8">
                  <FormField
                    control={form.control}
                    name="address"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>To</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            className={isSubmitted && !errors.address ? "border-green-300" : ""}
                            inputSize="large"
                            inputClassname="items-center"
                            placeholder="Paste or Select Receiver Address"
                            disabled={isValidating}
                            sufix={
                              <WalletSelectPopover
                                walletAddress={wallet.address}
                                onSubmit={(wallet) => {
                                  setSelectedWallet(wallet)
                                  form.setValue("address", wallet.address || "")
                                }}
                              />
                            }
                          />
                        </FormControl>

                        {isSubmitted && (
                          <FormMessage
                            className={errors.address ? "text-red-500" : "text-green-300"}
                          >
                            {errors.address ? errors.address.message : "Valid Solana address"}
                          </FormMessage>
                        )}
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="amount"
                    render={({ field }) => (
                      <FormItem>
                        <div className="flex items-center justify-between">
                          <FormLabel>Amount</FormLabel>

                          {selectedWallet && (
                            <div className="flex items-center gap-2">
                              <p className="text-muted-foreground">{totalSolAmount} SOL</p>
                              <Button
                                variant="outline"
                                onClick={() => form.setValue("amount", totalSolAmount / 2)}
                              >
                                Half
                              </Button>
                              <Button
                                variant="outline"
                                onClick={() => form.setValue("amount", totalSolAmount)}
                              >
                                Max
                              </Button>
                            </div>
                          )}
                        </div>

                        <FormControl>
                          <div className="flex items-center gap-4">
                            <div
                              className={cn(
                                "flex items-center justify-between gap-3 rounded-lg border border-white/5 px-4 py-2"
                              )}
                            >
                              <div className="flex items-center gap-2">
                                <Image
                                  src="https://assets.coingecko.com/coins/images/4128/standard/solana.png?1718769756"
                                  alt=""
                                  className="size-6 shrink-0 rounded-full"
                                />
                                SOL
                              </div>
                            </div>

                            <Input
                              type="number"
                              step="any"
                              min="0"
                              {...field}
                              onChange={(e) => field.onChange(Number(e.target.value))}
                              className="w-full"
                              inputClassname="text-end"
                              inputSize="large"
                            />
                          </div>
                        </FormControl>
                        <FormMessage />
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
            disabled={!selectedWallet || form.getValues("amount") <= 0 || isWithdrawing}
            onClick={handleWithdraw}
          >
            {isWithdrawing && <Loader size={16} />} Withdraw
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function waitingToast() {
  return toast.custom((t) => (
    <div className="realtive bg-background text-foreground border-border w-full space-y-2 rounded-md border px-4 py-3 shadow-lg sm:w-[var(--width)]">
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
    <div className="realtive bg-background text-foreground border-border w-full space-y-2 rounded-md border px-4 py-3 shadow-lg sm:w-[var(--width)]">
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
