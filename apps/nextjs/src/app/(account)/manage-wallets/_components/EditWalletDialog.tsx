import React from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { Edit } from "lucide-react"
import { Wallet } from "node_modules/@shotgun/zustand/src/useAccountStore"
import { useForm } from "react-hook-form"
import { z } from "zod"

import { Button, Input } from "~/components/ui"
import {
  Dialog,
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

const formSchema = z.object({ name: z.string().min(1, { message: "Required" }) })

type FormData = z.infer<typeof formSchema>

type Props = {
  wallet: Wallet
}

const EditWalletDialog = ({ wallet }: Props) => {
  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: wallet.name ?? wallet.apiKey,
    },
  })

  const { updateWallet } = useAccountStore((s) => s.actions)

  const onSubmit = (data: FormData) => {
    updateWallet({ ...wallet, name: data.name })
  }

  return (
    <Dialog>
      <DialogTrigger className="grid place-content-center p-1">
        <Edit size={12} />
      </DialogTrigger>

      <DialogContent>
        <DialogHeader className="border-none">
          <DialogTitle>Wallet Settings</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <div className="p-4">
              <FormField
                name="name"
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
            </div>

            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline" className="flex-1">
                  Cancel
                </Button>
              </DialogClose>

              <DialogClose asChild>
                <Button type="submit" className="flex-1">
                  Save
                </Button>
              </DialogClose>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}

export default EditWalletDialog
