"use client"

import React from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { Plus } from "lucide-react"
import { useForm } from "react-hook-form"
import { z } from "zod"

import { useAddWalletMutation } from "@shotgun/hooks/execution"

import { Button, Input } from "~/components/ui"
import {
  Dialog,
  DialogBody,
  DialogClose,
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

import { useAccountStore } from "@shotgun/zustand"

import { executionApiBaseUrl } from "~/constants"

const formSchema = z.object({
  wallet_name: z.string().min(1),
})

type FormData = z.infer<typeof formSchema>

const AddWalletDialog = () => {
  const { setActiveWallet } = useAccountStore((s) => s.actions)

  const addWalletMutation = useAddWalletMutation(executionApiBaseUrl)

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      wallet_name: "",
    },
  })

  const onSubmit = (data: FormData) => {
    addWalletMutation.mutate(
      { wallet_name: data.wallet_name },
      {
        onSuccess: (res) => {
          setActiveWallet(res.address)
        },
      }
    )
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button className="gap-2">
          <Plus size={16} /> Create New Wallet
        </Button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create Wallet</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <DialogBody>
              <FormField
                name="wallet_name"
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
            </DialogBody>

            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline">Cancel</Button>
              </DialogClose>

              <DialogClose asChild>
                <Button type="submit">Create</Button>
              </DialogClose>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}

export default AddWalletDialog
