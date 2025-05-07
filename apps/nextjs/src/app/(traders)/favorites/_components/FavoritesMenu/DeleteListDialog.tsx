"use client"

import React from "react"
import { Trash } from "lucide-react"
import { parseAsInteger, useQueryState } from "nuqs"

import { useDeleteListMutation } from "@shotgun/hooks/favorites"

import { Button } from "~/components/ui"
import { buttonVariants } from "~/components/ui/Button"
import {
  Dialog,
  DialogBody,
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
  index: number
}

const DeleteListDialog = ({ type, id, index }: Props) => {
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
        },
      }
    )
  }

  return (
    <Dialog>
      <DialogTrigger
        onClick={(e) => e.stopPropagation()}
        className={buttonVariants({ variant: "ghost", size: "icon" })}
      >
        <Trash size={16} />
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

        <DialogBody>
          <p>Are you sure you want to delete this list?</p>
        </DialogBody>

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
