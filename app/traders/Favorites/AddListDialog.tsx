'use client'

import React from 'react'
import { z } from 'zod'
import { Plus } from 'react-feather'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'

import useAddFavoritesListMutation from './useAddFavoritesListMutation'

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

const AddListDialog = () => {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Form>({
    resolver: zodResolver(FormSchema),
    defaultValues: { name: '' },
  })

  const { mutateAsync } = useAddFavoritesListMutation()

  const onSubmit = async (data: Form) => {
    await mutateAsync({ name: data.name })
  }

  return (
    <Dialog>
      <DialogTrigger className="w-full" disabled>
        <div className="flex w-full items-center gap-2 border-y border-border-background px-3 py-4 text-primary-dark hover:bg-hover">
          <Plus size={20} />
          <p>Add List</p>
        </div>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add List</DialogTitle>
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
              <Button variant="outline" className="w-full">
                Cancel
              </Button>
            </DialogClose>

            <Button className="w-full" disabled={isSubmitting}>
              Create List
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default AddListDialog
