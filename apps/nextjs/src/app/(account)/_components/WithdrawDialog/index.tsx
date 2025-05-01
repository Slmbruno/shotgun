import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { CircleCheckIcon, XIcon } from "lucide-react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"

import { useCurrencyFormatter } from "@shotgun/hooks"

import TokenSelectDialog, { BuyToken } from "~/app/(traders)/_components/TokenSelectDialog"
import Loader from "~/components/Loader"
import { Button, Input, Separator } from "~/components/ui"
import {
  Dialog,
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
import { formatAddress } from "@shotgun/utils/format"
import { useAccountStore } from "@shotgun/zustand"

import WalletSelectPopover from "./WalletSelectPopover"

const formSchema = z.object({
  address: z
    .string()
    .trim()
    .min(1, "Address is required")
    .refine((address) => /^([1-9A-HJ-NP-Za-km-z]{32,44})$/.test(address), "Invalid Solana address"),
})

const WithdrawDialog = ({ wallet }: { wallet: Wallet }) => {
  const [isOpen, setIsOpen] = useState(false)
  const [isWithdrawing, setIsWithdrawing] = useState(false)
  const [amount, setAmount] = useState(0)
  const [confirmation, setConfirmation] = useState(false)

  const [selectedWallet, setSelectedWallet] = useState<Wallet | null>(null)
  const [isValidating, setIsValidating] = useState(false)

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    mode: "onSubmit", // Ensures validation errors only appear after submission
  })

  const { isSubmitted, errors } = form.formState
  const activeWallet = useAccountStore((s) => s.activeWallet)

  const { formatCurrency } = useCurrencyFormatter()

  const [token, setToken] = useState<BuyToken>({
    denom: "SOL",
    maket: "Solana",
    address: "Sol111111111111111",
    amount: 0,
    usd_value: 185.23,
    image: "https://assets.coingecko.com/coins/images/4128/standard/solana.png?1718769756",
  })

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

    toast.custom((t) => (
      <div className="realtive bg-background text-foreground border-border w-full space-y-2 rounded-md border px-4 py-3 shadow-lg sm:w-[var(--width)]">
        <div className="flex justify-between">
          <p className="text-base font-semibold">
            {/*  {activeWallet?.custodial
              ? "Waiting for Transaction"
              : */}{" "}
            "Waiting For Wallet To Sign Transaction"
          </p>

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
          <Loader size={16} />
          <p>
            {/* {activeWallet?.custodial ? "Pending Transaction" : */} Pending wallet to sign
            {/* } */}
          </p>
        </div>
      </div>
    ))

    setTimeout(() => {
      setIsWithdrawing(false)
      toast.custom((t) => (
        <div className="realtive bg-background text-foreground border-border w-full space-y-2 rounded-md border px-4 py-3 shadow-lg sm:w-[var(--width)]">
          <div className="flex justify-between">
            <div className="space-y-2">
              <p className="text-base font-semibold">Transaction Confirmed</p>
              <p className="text-muted-foreground">
                Successfully sent {amount} {token.denom} to{" "}
                {formatAddress(selectedWallet?.address ?? "")}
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
            <CircleCheckIcon
              className="stroke-positive mt-0.5 shrink-0"
              size={16}
              aria-hidden="true"
            />
            <a href="s" className="text-muted-foreground underline">
              View Transaction
            </a>
          </div>
        </div>
      ))

      setIsOpen(false)
    }, 3000)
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

        {confirmation && activeWallet && selectedWallet ? (
          <div className="px-4">
            <div className="text-center">
              <p className="mb-3 text-base">({formatAddress(activeWallet.address)}) sending</p>
              <p className="mb-1 text-2xl font-semibold">
                {amount} {token.denom}
              </p>
              <p className="text-muted-foreground">{formatCurrency(amount * token.usd_value)}</p>
            </div>

            <Separator className="my-4" />

            <div className="space-y-2">
              <div className="flex justify-between">
                <p className="text-muted-foreground">Recipient</p>
                <p>{formatAddress(selectedWallet.address)}</p>
              </div>
              <div className="flex justify-between">
                <p className="text-muted-foreground">Network</p>
                <p>SOLANA</p>
              </div>
              <div className="flex justify-between">
                <p className="text-muted-foreground">Fee</p>
                <p>{formatCurrency(0.00234, { precision: 4 })}</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4 px-4">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="mx-auto max-w-3xl space-y-8">
                <FormField
                  control={form.control}
                  name="address"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>To</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          value={field.value || ""}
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
                        <FormMessage className={errors.address ? "text-red-500" : "text-green-300"}>
                          {errors.address ? errors.address.message : "Valid Solana address"}
                        </FormMessage>
                      )}
                    </FormItem>
                  )}
                />
              </form>
            </Form>

            <div className="space-y-2">
              <div className="flex justify-between">
                <p>Amount</p>

                {selectedWallet && (
                  <div className="flex items-center gap-2">
                    <p className="text-muted-foreground">{/* selectedWallet.balance */} 3 SOL</p>
                    <Button
                      variant="outline"
                      onClick={() => setAmount(/* selectedWallet.balance */ 3 / 2)}
                    >
                      Half
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setAmount(/* selectedWallet.balance */ 3)}
                    >
                      Max
                    </Button>
                  </div>
                )}
              </div>
              <div className="flex items-center gap-4">
                <TokenSelectDialog token={token} onSubmit={setToken} className="w-full" />

                <Input
                  value={amount}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  className="w-full"
                  inputClassname="text-end"
                  inputSize="large"
                />
              </div>
            </div>
          </div>
        )}

        <DialogFooter>
          {confirmation && (
            <Button variant="outline" className="w-full" onClick={() => setConfirmation(false)}>
              Back
            </Button>
          )}

          <Button
            className="w-full gap-2"
            disabled={!selectedWallet || amount <= 0 || isWithdrawing}
            onClick={handleWithdraw}
          >
            {isWithdrawing && <Loader size={16} />} Withdraw
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default WithdrawDialog
