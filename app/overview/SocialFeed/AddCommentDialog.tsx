'use client'

import React, { useState } from 'react'
import { z } from 'zod'
import { Plus } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'

import useAddCommentListMutation from './useAddCommentMutation'

import {
  Dialog,
  DialogClose,
  DialogTitle,
  DialogFooter,
  DialogHeader,
  DialogContent,
} from '../../../components/ui/Dialog'
import { Button, TextArea } from '../../../components/ui'

import { useSettingsStore } from '../../../stores'
import { toast } from 'sonner'

const FormSchema = z.object({
  comment: z.string().min(1, { message: 'Required' }),
})
type Form = z.infer<typeof FormSchema>

const AddCommentDialog = () => {
  const [open, setOpen] = useState(false)

  const wallet = useSettingsStore((s) => s.wallet)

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
    await mutateAsync({ comment: data.comment }, { onSuccess: () => setOpen(false) })
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <button
        onClick={() => {
          if (!wallet) {
            toast.error('Connect Wallet to Proceed!')
            return
          }

          setOpen(true)
        }}
        className="flex items-center gap-2 text-primary-dark"
      >
        <Plus size={16} />
        <p>New Comment</p>
      </button>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>New Comment</DialogTitle>
        </DialogHeader>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="custom-scrollbar flex flex-col overflow-y-scroll"
        >
          <div className="p-4">
            <div className="mb-3 text-sm">
              <label>Comment</label>
              <span
                className={`mt-1 text-sm text-red-400 ${errors.comment?.message ? '' : 'invisible'}`}
              >
                ({errors.comment?.message || '\u00A0'})
              </span>
            </div>

            <TextArea
              id="description"
              className="ml-1 flex-1"
              placeholder="How can I eat farnel everyday for free?"
              {...register('comment')}
            />
          </div>

          <DialogFooter>
            <DialogClose asChild>
              <Button variant="clear" className="w-full">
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
