"use client"

import React from "react"
import { Trash } from "lucide-react"
import { parseAsInteger, useQueryState } from "nuqs"

import { useDeleteListMutation } from "@shotgun/hooks/favorites"

import { Button } from "~/components/ui"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/Dialog"

import { TraderType } from "@shotgun/types"

import { apiBaseUrl } from "~/constants"

type Props = {
  id: string
  type: TraderType
  onSubmitClick: () => void
  index: number
}

const DeleteListDialog = ({ type, id, onSubmitClick, index }: Props) => {
  const [listIdx, setListIdx] = useQueryState("listIdx", parseAsInteger.withDefault(0))

  const deleteListMutation = useDeleteListMutation(apiBaseUrl, type)

  const onDelete = () => {
    deleteListMutation.mutate(
      { id },
      {
        onSuccess: () => {
          if (listIdx === index) {
            void setListIdx(0)
          }

          onSubmitClick()
        },
      }
    )
  }

  return (
    <Dialog>
      <DialogTrigger
        onClick={(e) => e.stopPropagation()}
        className="text-muted-foreground hover:text-foreground flex items-center justify-between gap-2 rounded-md p-3 hover:bg-white/[0.02]"
      >
        <p className="text-destructive">Delete</p>
        <Trash size={16} className="stroke-destructive" />
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-4">
            <Trash className="stroke-muted-foreground size-4" />
            Delete List
          </DialogTitle>
          <DialogDescription>
            You will lose all custom settings you might have set this far.
          </DialogDescription>
        </DialogHeader>

        <DialogFooter className="border-none">
          <DialogClose asChild>
            <Button variant="ghost">Cancel</Button>
          </DialogClose>
          <DialogClose asChild>
            <Button onClick={onDelete} disabled={deleteListMutation.isPending}>
              Delete
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default DeleteListDialog
