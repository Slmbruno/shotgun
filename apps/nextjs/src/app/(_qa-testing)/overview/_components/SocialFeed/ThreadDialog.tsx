"use client"

import React, { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { Plus } from "lucide-react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"

import useAddCommentListMutation from "../../_hooks/useAddCommentMutation"
import { useDateFormatter } from "@shotgun/hooks"

import Identicon from "~/components/Identicon"
import { Button, TextArea } from "~/components/ui"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "~/components/ui/Dialog"

import { cn } from "@shotgun/utils"
import { formatAddress } from "@shotgun/utils/format"
import { useAccountStore } from "@shotgun/zustand"

import VoteButtons from "../VoteButtons"
import Reply from "./Reply"
import { Comment } from "./types"

const FormSchema = z.object({
  comment: z.string().min(1, { message: "Required" }),
})

type Form = z.infer<typeof FormSchema>

type Props = {
  comment: Comment
  isOpen: boolean
  setIsOpen: () => void
}

const ThreadDialog = ({ comment, isOpen, setIsOpen }: Props) => {
  const [commentAreaVisible, setCommentAreaVisible] = useState(false)

  const activeWallet = useAccountStore((s) => s.activeWallets[0])

  const formatDate = useDateFormatter()

  const { register, handleSubmit, reset } = useForm<Form>({
    resolver: zodResolver(FormSchema),
    defaultValues: { comment: "" },
  })

  const { mutateAsync } = useAddCommentListMutation()

  const onSubmit = async (data: Form) => {
    await mutateAsync(
      { comment: data.comment, parentComment: comment.id },
      {
        onSuccess: () => {
          setCommentAreaVisible(false)
          reset()
        },
      }
    )
  }

  const onClose = () => {
    setIsOpen()
    setCommentAreaVisible(false)
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>
            <div className="flex items-center gap-3 p-4">
              <div className="relative">
                <div className="bg-primary absolute top-0 right-0 size-4 rounded-full" />
                <Identicon string={comment.wallet_address} size={24} />
              </div>

              <div>
                <p>{formatAddress(comment.wallet_address)}</p>
                <p className="text-muted-foreground">{formatDate(Number(comment.timestamp))}</p>
              </div>
            </div>
          </DialogTitle>
        </DialogHeader>

        <div className="p-4">
          <p>{comment.comment}</p>

          <VoteButtons comment={comment} />
        </div>

        <div className="border-border-background flex flex-col border-y">
          {commentAreaVisible ? (
            <form
              onSubmit={handleSubmit(onSubmit)}
              className="custom-scrollbar flex flex-col gap-3 overflow-y-auto p-1"
            >
              <div>
                <TextArea
                  id="description"
                  className="ml-1 flex-1"
                  placeholder="How can I eat farnel everyday for free?"
                  {...register("comment")}
                />
              </div>

              <div className="flex items-center justify-end gap-4">
                <Button onClick={() => setCommentAreaVisible(false)} variant="outline">
                  Cancel
                </Button>
                <Button>Comment</Button>
              </div>
            </form>
          ) : (
            <button
              onClick={() => {
                if (!activeWallet) {
                  toast.info("Connect a wallet to proceed!")
                  return
                }

                setCommentAreaVisible(true)
              }}
              className={cn(
                "flex w-full cursor-pointer items-center justify-start gap-3 from-[rgba(217,251,205,0.05)] to-[rgba(23,26,43,0.05)] px-3 py-2 hover:bg-linear-to-r"
              )}
            >
              <Plus className="stroke-primary" />
              <p>Add a comment</p>
            </button>
          )}
        </div>

        {comment.replies.length > 0 && (
          <div className="flex flex-col gap-5 p-4">
            {comment.replies.map((reply) => (
              <Reply key={reply.id} reply={reply} />
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}

export default ThreadDialog
