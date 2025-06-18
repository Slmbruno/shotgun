import React, { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { Edit2 } from "lucide-react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"

import { useUpdateAffiliateCodeMutation } from "@shotgun/hooks/affiliates"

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

import { apiBaseUrl } from "~/constants"

const formSchema = z.object({
  affiliate_code: z.string().min(3, { message: "Minimum 3 characters" }),
})

type FormData = z.infer<typeof formSchema>

type Props = {
  affiliateCode: string
}

const EditAffiliateCodeDialog = ({ affiliateCode }: Props) => {
  const [open, setOpen] = useState(false)

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: { affiliate_code: affiliateCode },
    values: { affiliate_code: affiliateCode },
  })

  const updateAffiliateCodeMutation = useUpdateAffiliateCodeMutation(apiBaseUrl)

  const onSubmit = (data: FormData) => {
    updateAffiliateCodeMutation.mutate(
      { affiliate_code: data.affiliate_code },
      {
        onSuccess: (data) => {
          if (data.success) {
            toast.success("Affiliate code updated")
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
      <DialogTrigger>
        <Button variant="ghost" size="icon">
          <Edit2 className="stroke-muted-foreground size-4" />
        </Button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Affiliate Code</DialogTitle>
        </DialogHeader>

        <DialogBody>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
              <div className="p-4">
                <FormField
                  name="affiliate_code"
                  control={form.control}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>New Affiliate Code</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Enter your new code" />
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

                <Button type="submit" className="flex-1">
                  Save
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogBody>
      </DialogContent>
    </Dialog>
  )
}

export default EditAffiliateCodeDialog
