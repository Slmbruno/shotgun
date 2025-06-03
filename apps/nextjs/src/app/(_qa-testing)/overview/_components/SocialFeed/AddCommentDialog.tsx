"use client"

import React, { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { Plus } from "lucide-react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"

import useAddCommentListMutation from "../../_hooks/useAddCommentMutation"

import { Button, TextArea } from "~/components/ui"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "~/components/ui/Dialog"

import { useAccountStore } from "@shotgun/zustand"

const FormSchema = z.object({
  comment: z.string().min(1, { message: "Required" }),
})
type Form = z.infer<typeof FormSchema>

const AddCommentDialog = () => {
  const [open, setOpen] = useState(false)

  const activeWallet = useAccountStore((s) => s.activeWallets[0])

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Form>({
    resolver: zodResolver(FormSchema),
    defaultValues: { comment: "" },
  })

  const { mutateAsync } = useAddCommentListMutation()

  const onSubmit = async (data: Form) => {
    await mutateAsync({ comment: data.comment }, { onSuccess: () => setOpen(false) })
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <button
        onClick={() => {
          if (!activeWallet) {
            toast.error("Connect Wallet to Proceed!")
            return
          }

          setOpen(true)
        }}
        className="text-primary flex items-center gap-2"
      >
        <Plus size={16} />
        <p>New Thread</p>
      </button>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>New Thread</DialogTitle>
        </DialogHeader>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="custom-scrollbar flex flex-col overflow-y-auto"
        >
          <div className="p-4">
            <div className="mb-3 text-sm">
              <label>Comment</label>
              <span
                className={`mt-1 text-sm text-red-400 ${errors.comment?.message ? "" : "invisible"}`}
              >
                ({errors.comment?.message ?? "\u00A0"})
              </span>
            </div>

            <TextArea
              id="description"
              className="ml-1 flex-1"
              placeholder="How can I eat farnel everyday for free?"
              {...register("comment")}
            />
          </div>

          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline" className="w-full">
                Cancel
              </Button>
            </DialogClose>

            <Button className="w-full" type="submit" disabled={isSubmitting}>
              Create Comment
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default AddCommentDialog
