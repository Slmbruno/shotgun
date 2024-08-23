'use client'

import React, { useState } from 'react'
import { z } from 'zod'
import { toast } from 'sonner'
import Identicon from 'react-identicons'
import { useForm } from 'react-hook-form'
import { MessageSquare, Plus } from 'lucide-react'
import { zodResolver } from '@hookform/resolvers/zod'

import { useDateFormat } from '../../../hooks'
import useAddCommentListMutation from './useAddCommentMutation'

import Reply from './Reply'
import VoteButtons from './VoteButtons'
import { Button, TextArea } from '../../../components/ui'
import { Dialog, DialogHeader, DialogContent, DialogTrigger } from '../../../components/ui/Dialog'

import { cn } from '../../../utils'
import { Comment } from './useGetRecentCommentsQuery'
import { formatAddress } from '../../../utils/format'
import { useSettingsStore } from '../../../stores'

const FormSchema = z.object({
  comment: z.string().min(1, { message: 'Required' }),
})

type Form = z.infer<typeof FormSchema>

type Props = {
  comment: Comment
}

const ThreadDialog = ({ comment }: Props) => {
  const [open, setOpen] = useState(false)
  const [commentAreaVisible, setCommentAreaVisible] = useState(false)

  const wallet = useSettingsStore((s) => s.wallet)

  const formatDate = useDateFormat()

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Form>({
    resolver: zodResolver(FormSchema),
    defaultValues: { comment: '' },
  })

  const { mutateAsync } = useAddCommentListMutation()

  const onSubmit = async (data: Form) => {
    await mutateAsync(
      { comment: data.comment, parentComment: comment.id }
      // { onSuccess: () => setOpen(false) }
    )
  }

  const onClose = () => {
    setOpen(!open)
    setCommentAreaVisible(false)
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogTrigger>
        <MessageSquare size={20} className="stroke-text-secondary hover:stroke-white" />
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <div className="flex items-center gap-3 p-4">
            <div className="relative">
              <div className="absolute right-0 top-0 size-4 rounded-full bg-primary" />
              <Identicon string={comment.wallet_address} size={24} />
            </div>

            <div>
              <p>{formatAddress(comment.wallet_address)}</p>
              <p className="text-text-muted">{formatDate(Number(comment.timestamp))}</p>
            </div>
          </div>
        </DialogHeader>

        <div className="p-4">
          <p>{comment.comment}</p>

          <VoteButtons comment={comment} />
        </div>

        <div className="flex flex-col border-y border-border-background">
          {commentAreaVisible ? (
            <form
              onSubmit={handleSubmit(onSubmit)}
              className="custom-scrollbar flex flex-col gap-3 overflow-y-scroll p-1"
            >
              <div>
                <TextArea
                  id="description"
                  className="ml-1 flex-1"
                  placeholder="How can I eat farnel everyday for free?"
                  {...register('comment')}
                />
              </div>

              <div className="flex items-center justify-end gap-4">
                <Button onClick={() => setCommentAreaVisible(false)} variant="clear">
                  Cancel
                </Button>
                <Button>Comment</Button>
              </div>
            </form>
          ) : (
            <button
              onClick={() => {
                if (!wallet) {
                  toast('Connect a wallet to proceed!')
                  return
                }

                setCommentAreaVisible(true)
              }}
              className={cn(
                'flex w-full cursor-pointer items-center justify-start gap-3 from-[rgba(217,251,205,0.05)] to-[rgba(23,26,43,0.05)] px-3 py-2 hover:bg-gradient-to-r'
              )}
            >
              <Plus className="stroke-primary-light" />
              <p>Add a comment</p>
            </button>
          )}
        </div>

        {comment.replies.length > 0 && (
          <div className="flex flex-col p-4">
            {comment.replies.map((reply) => (
              <Reply reply={reply} />
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}

export default ThreadDialog
