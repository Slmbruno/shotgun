'use client'

import React from 'react'
import { z } from 'zod'
import { Edit } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'

import useUpdateFavoritesListMutation from './useUpdateFavoritesListMutation'

import {
  Dialog,
  DialogClose,
  DialogTitle,
  DialogFooter,
  DialogHeader,
  DialogTrigger,
  DialogContent,
} from '../../../components/ui/Dialog'
import { Button, Input } from '../../../components/ui'

const FormSchema = z.object({
  name: z.string().min(1, { message: 'Required' }),
})
type Form = z.infer<typeof FormSchema>

type Props = {
  listId: string
  name: string
}

const EditListDialog = ({ listId, name }: Props) => {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Form>({
    resolver: zodResolver(FormSchema),
    defaultValues: { name: name },
  })

  const { mutateAsync } = useUpdateFavoritesListMutation()

  const onSubmit = async (data: Form) => {
    console.log('onSubmit')
    console.log('data')
    await mutateAsync({ listId: listId, name: data.name })
  }

  return (
    <Dialog>
      <DialogTrigger className="w-full">
        <button className="flex items-center gap-2 p-3 text-text-secondary hover:text-white">
          <Edit size={16} />
          <p>Rename</p>
        </button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit List</DialogTitle>
        </DialogHeader>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="custom-scrollbar flex flex-col overflow-y-scroll"
        >
          <div className="p-4">
            <div className="mb-3 text-sm">
              <label>Name</label>{' '}
              <span
                className={`mt-1 text-sm text-red-400 ${errors.name?.message ? '' : 'invisible'}`}
              >
                ({errors.name?.message || '\u00A0'})
              </span>
            </div>
            <Input error={!!errors.name?.message} {...register('name')} />
          </div>

          <DialogFooter>
            <DialogClose asChild>
              <Button variant="clear" className="w-full">
                Cancel
              </Button>
            </DialogClose>

            <Button className="w-full" disabled={isSubmitting}>
              Save
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default EditListDialog
