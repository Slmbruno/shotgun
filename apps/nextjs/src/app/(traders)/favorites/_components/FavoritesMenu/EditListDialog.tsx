"use client"

import React, { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { Pen } from "lucide-react"
import { useForm } from "react-hook-form"
import { z } from "zod"

import { useUpdateListMutation } from "@shotgun/hooks/favorites"

import { Button, Input } from "~/components/ui"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "~/components/ui/Dialog"

import { apiBaseUrl } from "~/constants"

const FormSchema = z.object({
  name: z.string().min(1, { message: "Required" }),
})
type Form = z.infer<typeof FormSchema>

type Props = {
  id: string
  name: string
  children: React.ReactNode
  onSubmitClick: () => void
}

const EditListDialog = ({ id, children, name, onSubmitClick }: Props) => {
  const [isOpen, setIsOpen] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Form>({
    resolver: zodResolver(FormSchema),
    defaultValues: { name: name },
  })

  const updateListMutation = useUpdateListMutation(apiBaseUrl)

  const onSubmit = (data: Form) => {
    updateListMutation.mutate({ id, name: data.name }, { onSettled: () => setIsOpen(false) })

    onSubmitClick()
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      {children}

      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-4">
            <Pen className="size-4 stroke-muted-foreground" />
            Rename List
          </DialogTitle>
        </DialogHeader>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="custom-scrollbar flex flex-col overflow-y-auto"
        >
          <div className="p-4">
            <div className="mb-2 text-sm">
              <label>Rename this list</label>{" "}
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
              <Button variant="outline">Cancel</Button>
            </DialogClose>

            <Button type="submit" disabled={isSubmitting}>
              Save
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default EditListDialog
