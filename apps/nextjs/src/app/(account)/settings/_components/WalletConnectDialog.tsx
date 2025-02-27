import React, { useState } from "react"
import Image from "next/image"
import { zodResolver } from "@hookform/resolvers/zod"
import { ArrowUpRight } from "lucide-react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import * as z from "zod"

import { Button, Checkbox, Input } from "~/components/ui"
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
import PasswordInput from "~/components/ui/PasswordInput"

import { ProtocolInfo, ProtocolKeys } from "@shotgun/types/protocols"
import { requiresPassphrase, validateAddress } from "@shotgun/utils/wallets"
import { useAccountStore } from "@shotgun/zustand"

const formSchema = z.object({
  apiKey: z.string().min(1, { message: "Required" }),
  apiSecret: z.string().min(1, { message: "Required" }),
  passphrase: z.string().optional(),
  walletName: z.string().optional(),
  isNonceChecked: z.boolean().default(true),
})

type FormData = z.infer<typeof formSchema>

type Props = {
  protocol: ProtocolInfo
}

// TODO: deprecated
const WalletConnectDialog = ({ protocol }: Props) => {
  const [isOpen, setIsOpen] = useState(false)

  const form = useForm<FormData>({
    resolver: zodResolver(
      formSchema.refine((data) => !requiresPassphrase(protocol.key) || data.passphrase?.trim(), {
        message: "Required",
        path: ["passphrase"],
      })
    ),
  })

  const wallets = useAccountStore((s) => s.wallets)
  const { addWallet } = useAccountStore((s) => s.actions)

  const passphrase = requiresPassphrase(protocol.key)

  function onSubmit(data: FormData) {
    try {
      if (protocol.key === ProtocolKeys.KRAKEN && !data.isNonceChecked) {
        toast.error("")
        return
      }

      const validatedAddress = validateAddress(
        protocol.key,
        data.apiKey,
        data.apiSecret,
        data.passphrase
      )

      if (!validatedAddress) {
        toast.error("Invalid Api Key or Api Secret!")
        return
      }

      if (wallets.some((wallet) => wallet.apiKey === data.apiKey)) {
        toast.error("Wallet already exists!")
        return
      }

      addWallet(data.apiKey, validatedAddress, data.walletName)
      setIsOpen(false)
    } catch (error) {
      console.error("Form submission error", error)
      toast.error("Failed to submit the form. Please try again.")
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger className="flex min-w-52 items-center gap-2 rounded-xl bg-gradient-to-r from-white/[0.04] to-white/10 px-3 py-2 hover:bg-white/5">
        <Image
          alt=""
          width={32}
          height={32}
          src={protocol.image}
          className="size-8 shrink-0 rounded-full border-border"
        />

        {protocol.name}
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Connect your {protocol.name} Wallet</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <div className="space-y-8 p-4">
              <FormField
                control={form.control}
                name="apiKey"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>API Key</FormLabel>
                    <FormControl>
                      <PasswordInput placeholder="Your API Key" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="apiSecret"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>API Secret</FormLabel>
                    <FormControl>
                      <PasswordInput placeholder="Your API Secret" {...field} />
                    </FormControl>

                    <FormMessage />
                  </FormItem>
                )}
              />

              {passphrase && (
                <FormField
                  control={form.control}
                  name="passphrase"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Passphrase</FormLabel>
                      <FormControl>
                        <Input placeholder="Your Passphrase" {...field} />
                      </FormControl>

                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              <FormField
                control={form.control}
                name="walletName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Wallet Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Input wallet display name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {protocol.key === ProtocolKeys.KRAKEN && (
                <FormField
                  control={form.control}
                  name="isNonceChecked"
                  render={({ field }) => (
                    <FormItem className="flex items-center space-x-3 space-y-0 rounded-md">
                      <FormControl>
                        <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                      </FormControl>
                      <div className="space-y-1 leading-none">
                        <FormLabel>Make sure to have a minimum Nonce Window of 60</FormLabel>
                        <FormMessage />
                      </div>
                    </FormItem>
                  )}
                />
              )}

              <div className="flex flex-col gap-2">
                <p className="flex gap-2">
                  Where do I find my {protocol.name} API key? -
                  <a
                    href={protocol.urls?.help}
                    target="_blank"
                    className="flex cursor-pointer items-center gap-1 text-sm font-medium text-primary hover:underline"
                  >
                    Go there!
                    <ArrowUpRight className="size-4" />
                  </a>
                </p>

                <p className="flex gap-2">
                  {`Don't have a ${protocol.name} account yet? -`}
                  <a
                    href={protocol.urls?.createApi}
                    target="_blank"
                    className="flex cursor-pointer items-center gap-1 text-sm font-medium text-primary hover:underline"
                  >
                    Register!
                    <ArrowUpRight className="size-4" />
                  </a>
                </p>
              </div>
            </div>

            <DialogFooter>
              <Button type="submit" className="flex-1">
                Connect
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}

export default WalletConnectDialog
