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
  DialogTrigger,
} from "~/components/ui/Dialog"

import { apiBaseUrl } from "~/constants"

const FormSchema = z.object({
  name: z.string().min(1, { message: "Required" }),
})
type Form = z.infer<typeof FormSchema>

type Props = {
  id: string
  name: string
  onSubmitClick: () => void
}

const RenameListDialog = ({ id, name, onSubmitClick }: Props) => {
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
      <DialogTrigger
        onClick={(e) => e.stopPropagation()}
        className="text-muted-foreground hover:text-foreground flex w-full items-center justify-between gap-2 rounded-md p-3 hover:bg-white/[0.02]"
      >
        <p>Rename</p>
        <Pen size={16} />
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-4">
            <Pen className="stroke-muted-foreground size-4" />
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

export default RenameListDialog
