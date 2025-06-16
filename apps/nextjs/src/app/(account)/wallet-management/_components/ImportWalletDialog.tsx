"use client"

import React from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import bs58 from "bs58"
import { Import } from "lucide-react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"

import { useImportPrivateKeyMutation } from "@shotgun/hooks/execution"

import { Button, Image, Input, TextArea } from "~/components/ui"
import {
  Dialog,
  DialogBody,
  DialogContent,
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

import { executionApiBaseUrl } from "~/constants"

const formSchema = z.object({
  privateKey: z
    .string()
    .refine(
      (key) => {
        let decoded: Uint8Array | null = null

        try {
          decoded = bs58.decode(key)
        } catch (error: unknown) {
          if (error instanceof Error) {
            console.error(error.message)
          }
          return false
        }

        if (decoded.length === 32 || decoded.length === 64) return true // Solana keys must be 32 or 64 bytes

        // Check if it's a valid Hex (EVM)
        return /^0x[a-fA-F0-9]{64}$/.test(key)
      },
      {
        message:
          "Error: The private key should be in Base58 format for Solana or Hex format for EVM",
      }
    )
    .optional(),
  walletName: z.string().optional(),
})

type FormData = z.infer<typeof formSchema>

const ImportWalletDialog = () => {
  const importPrivateKeyMutations = useImportPrivateKeyMutation(executionApiBaseUrl)

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
  })

  async function onSubmit(values: FormData) {
    if (!values.privateKey || !values.walletName) {
      toast.error("Please enter a private key and wallet name")
      return
    }

    try {
      await importPrivateKeyMutations.mutateAsync({
        private_key: values.privateKey ?? "",
        wallet_name: values.walletName ?? "",
      })

      toast.success("Wallet Imported")
    } catch (error) {
      console.error("Form submission error", error)
      toast.error("Failed to submit the form. Please try again.")
    }
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" className="w-fit gap-2">
          <Import size={16} /> Import Wallet
        </Button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader className="border-none">
          <DialogTitle>Import Wallet</DialogTitle>
        </DialogHeader>

        <DialogBody>
          <div className="flex items-center justify-between">
            <p>Wallet Type</p>
            <div className="flex items-center gap-1">
              <Image
                alt=""
                className="size-4 rounded-full"
                src="https://assets.coingecko.com/coins/images/4128/standard/solana.png?1718769756"
              />

              <p>Solana</p>
            </div>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 p-4">
              <FormField
                control={form.control}
                name="privateKey"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <TextArea
                        placeholder="Enter Private Key"
                        className="resize-none"
                        {...field}
                      />
                    </FormControl>

                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                name="walletName"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Wallet Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Name your wallet" {...field} />
                    </FormControl>

                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button variant="outline" className="w-full">
                Import
              </Button>
            </form>
          </Form>
        </DialogBody>
      </DialogContent>
    </Dialog>
  )
}

export default ImportWalletDialog
