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
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/Dialog"

import { TraderType } from "@shotgun/types"
import { FavoritesList } from "@shotgun/types/favorites"

import { apiBaseUrl } from "~/constants"

type Props = {
  list: FavoritesList
  type: TraderType
  index: number
}

const DeleteListDialog = ({ type, list, index }: Props) => {
  const [listIdx, setListIdx] = useQueryState("listIdx", parseAsInteger.withDefault(0))

  const deleteListMutation = useDeleteListMutation(apiBaseUrl, type)

  const onDelete = () => {
    deleteListMutation.mutate(
      { id: list._id },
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
            <Trash className="stroke-foreground-tertiary size-4" />
            Delete List
          </DialogTitle>
        </DialogHeader>

        <DialogBody>
          <p className="text-center">
            Are you sure you want to delete “{list.name}” favorites list?
          </p>
        </DialogBody>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Cancel</Button>
          </DialogClose>
          <DialogClose asChild>
            <Button
              onClick={onDelete}
              variant="destructive"
              disabled={deleteListMutation.isPending}
            >
              Delete
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default DeleteListDialog
