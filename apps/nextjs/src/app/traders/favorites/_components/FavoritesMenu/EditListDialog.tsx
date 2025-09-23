"use client"

import React from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"

import { useUpdateListMutation } from "@shotgun/hooks/favorites"

import { Button, Input } from "~/components/ui"
import {
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "~/components/ui/Dialog"

import { FavoritesList } from "@shotgun/types/favorites"

import { apiBaseUrl } from "~/constants"

const FormSchema = z.object({
  name: z.string().min(1, { message: "Required" }),
})
type Form = z.infer<typeof FormSchema>

type Props = {
  list: FavoritesList
  onClose: () => void
}

const EditListDialog = ({ list, onClose }: Props) => {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Form>({ resolver: zodResolver(FormSchema), defaultValues: { name: list.name } })

  const updateListMutation = useUpdateListMutation(apiBaseUrl)

  const onSubmit = (data: Form) => {
    updateListMutation.mutate(
      { name: data.name, id: list._id, type: list.type },
      {
        onSuccess: () => {
          onClose()
        },
      }
    )
  }

  return (
    <DialogContent onClick={(e) => e.stopPropagation()}>
      <DialogHeader>
        <DialogTitle>Edit List</DialogTitle>
      </DialogHeader>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="custom-scrollbar flex flex-col overflow-y-auto"
      >
        <div className="p-4">
          <div className="mb-3 text-sm">
            <label>List Name</label>{" "}
            <span
              className={`mt-1 text-sm text-red-400 ${errors.name?.message ? "" : "invisible"}`}
            >
              ({errors.name?.message ?? "\u00A0"})
            </span>
          </div>
          <Input error={!!errors.name?.message} {...register("name")} />
        </div>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline" className="w-full">
              Cancel
            </Button>
          </DialogClose>

          <Button type="submit" variant="secondary" className="w-full" disabled={isSubmitting}>
            Save
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  )
}

export default EditListDialog
