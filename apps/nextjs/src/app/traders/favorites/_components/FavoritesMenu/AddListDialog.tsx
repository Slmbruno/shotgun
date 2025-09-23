"use client"

import React, { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"

import { useCreateListMutation } from "@shotgun/hooks/favorites"

import { Button, Input } from "~/components/ui"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "~/components/ui/Dialog"

import { TraderType } from "@shotgun/types"

import { apiBaseUrl } from "~/constants"

const FormSchema = z.object({
  name: z.string().min(1, { message: "Required" }),
})
type Form = z.infer<typeof FormSchema>

type Props = {
  type: TraderType
  children: React.ReactNode
}

const AddListDialog = ({ children, type }: Props) => {
  const [open, setOpen] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<Form>({ resolver: zodResolver(FormSchema), defaultValues: { name: "" } })

  const createListMutation = useCreateListMutation(apiBaseUrl, type)

  const onSubmit = (data: Form) => {
    createListMutation.mutate(
      { name: data.name, type },
      {
        onSuccess: () => {
          setOpen(false)
          reset()
        },
      }
    )
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {children}

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add New List</DialogTitle>
        </DialogHeader>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="custom-scrollbar flex flex-col overflow-y-auto"
        >
          <div className="p-4">
            <span className={`mt-1 text-sm text-red-400 ${errors.name?.message ? "" : "hidden"}`}>
              ({errors.name?.message ?? "\u00A0"})
            </span>
            <Input error={!!errors.name?.message} placeholder="List Name" {...register("name")} />
          </div>

          <DialogFooter>
            <Button type="submit" className="flex-1" disabled={isSubmitting}>
              Create
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default AddListDialog
