"use client"

import React from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { Plus } from "lucide-react"
import { useForm } from "react-hook-form"
import { z } from "zod"

import { Button, Input } from "~/components/ui"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/Dialog"

import useAddFavoritesListMutation from "../../hooks/favorites/useAddFavoritesListMutation"

const FormSchema = z.object({
  name: z.string().min(1, { message: "Required" }),
})
type Form = z.infer<typeof FormSchema>

const AddListDialog = () => {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Form>({
    resolver: zodResolver(FormSchema),
    defaultValues: { name: "" },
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
          className="custom-scrollbar flex flex-col overflow-y-auto"
        >
          <div className="p-4">
            <div className="mb-3 text-sm">
              <label>Name</label>{" "}
              <span
                className={`mt-1 text-sm text-red-400 ${errors.name?.message ? "" : "invisible"}`}
              >
                ({errors.name?.message || "\u00A0"})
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
