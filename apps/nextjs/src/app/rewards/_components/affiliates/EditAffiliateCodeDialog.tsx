import React, { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { AlertTriangle, Edit2 } from "lucide-react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"

import { useUpdateAffiliateCodeMutation } from "@shotgun/hooks/affiliates"

import { Button, Input } from "~/components/ui"
import { Badge } from "~/components/ui/Badge"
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

import { apiBaseUrl } from "~/constants"

const formSchema = z.object({
  affiliate_code: z.string().min(3, { message: "Minimum 3 characters" }),
})

type FormData = z.infer<typeof formSchema>

const EditAffiliateCodeDialog = () => {
  const [open, setOpen] = useState(false)

  const { setCustomCode } = useAccountStore((s) => s.actions)

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: { affiliate_code: "" },
  })

  const updateAffiliateCodeMutation = useUpdateAffiliateCodeMutation(apiBaseUrl)

  const onSubmit = (data: FormData) => {
    updateAffiliateCodeMutation.mutate(
      { affiliate_code: data.affiliate_code },
      {
        onSuccess: (data) => {
          if (data.success) {
            toast.success("Affiliate code updated")
            setCustomCode()
            handleOpenChange(false)
          } else {
            toast.error("Failed to update affiliate code")
          }
        },
      }
    )
  }

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      form.reset()
    }

    setOpen(open)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon">
          <Edit2 className="stroke-foreground-tertiary size-4" />
        </Button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Set Your Affiliate Code</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <DialogBody className="gap-4">
              <FormField
                name="affiliate_code"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-foreground-tertiary">Affiliate Code</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="Enter your custom code" />
                    </FormControl>

                    <FormMessage />
                  </FormItem>
                )}
              />

              <Badge size="lg" variant="alert" className="gap-2">
                <AlertTriangle className="size-4" />
                Once you set up your affiliate link, you can’t change it!
              </Badge>
            </DialogBody>

            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline" className="flex-1">
                  Cancel
                </Button>
              </DialogClose>

              <Button type="submit" className="flex-1">
                Save
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}

export default EditAffiliateCodeDialog
