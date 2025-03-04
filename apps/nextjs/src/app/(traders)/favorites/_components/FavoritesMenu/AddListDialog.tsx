"use client"

import React from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"

import { useCreateListMutation } from "@shotgun/hooks/favorites"

import { Button, Input } from "~/components/ui"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "~/components/ui/Dialog"

import { TraderType } from "@shotgun/types"

import { shotgunApiBaseUrl } from "~/constants"

const FormSchema = z.object({
  name: z.string().min(1, { message: "Required" }),
})
type Form = z.infer<typeof FormSchema>

type Props = {
  children: React.ReactNode
}

const AddListDialog = ({ children }: Props) => {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Form>({ resolver: zodResolver(FormSchema), defaultValues: { name: "" } })

  const createListMutation = useCreateListMutation(shotgunApiBaseUrl)

  const onSubmit = (data: Form) => {
    createListMutation.mutate({
      name: data.name,
      type: TraderType.PERPS, //TODO
    })
  }

  return (
    <Dialog>
      {children}

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Favorites List</DialogTitle>
        </DialogHeader>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="custom-scrollbar flex flex-col overflow-y-auto"
        >
          <div className="p-4">
            <div className="mb-3 text-sm">
              <label>Name</label>{" "}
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

            <DialogClose asChild>
              <Button type="submit" className="w-full" disabled={isSubmitting}>
                Create List
              </Button>
            </DialogClose>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default AddListDialog
