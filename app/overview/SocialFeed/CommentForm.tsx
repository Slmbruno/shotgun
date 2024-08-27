import { zodResolver } from '@hookform/resolvers/zod'
import React from 'react'
import { useForm } from 'react-hook-form'
import useAddCommentListMutation from './useAddCommentMutation'
import { Button, TextArea } from '../../../components/ui'
import { z } from 'zod'
import { Comment } from './useGetRecentCommentsQuery'

const FormSchema = z.object({
  comment: z.string().min(1, { message: 'Required' }),
})

type Form = z.infer<typeof FormSchema>

type Props = {
  comment: Comment
  onClose: () => void
}

const CommentForm = ({ comment, onClose }: Props) => {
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

    onClose()
  }

  return (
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
        <Button onClick={onClose} variant="outline">
          Cancel
        </Button>
        <Button>Comment</Button>
      </div>
    </form>
  )
}

export default CommentForm
