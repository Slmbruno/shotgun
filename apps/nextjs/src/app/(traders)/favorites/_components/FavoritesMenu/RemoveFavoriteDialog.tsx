import React from "react"
import { Trash } from "lucide-react"

import { useDeleteFavoriteMutation } from "@shotgun/hooks/favorites"

import { Button } from "~/components/ui"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/components/ui/Dialog"

import { TraderType } from "@shotgun/types"
import { FavoritesList } from "@shotgun/types/favorites"

import { shotgunApiBaseUrl } from "~/constants"

type Props = {
  id: string
  type: TraderType
  lists: FavoritesList[]
}

const RemoveFavoriteDialog = ({ lists, id, type }: Props) => {
  const deleteFavoriteMutation = useDeleteFavoriteMutation(shotgunApiBaseUrl, { type })

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size="icon" variant="outline">
          <Trash className="size-3" />
        </Button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Remove favorite user</DialogTitle>
        </DialogHeader>

        <div className="p-4">
          <p className="text-text-secondary">
            Are you sure you want to remove this user from your favorite users?
          </p>

          {lists.length > 0 && (
            <>
              <p className="mb-2 mt-4">This will also remove the user from the following lists:</p>
              {lists.map((list) => (
                <p key={list._id} className="p-2 text-muted-foreground">
                  - {list.name}
                </p>
              ))}
            </>
          )}
        </div>

        <DialogFooter>
          <DialogClose>
            <Button variant="outline">Cancel</Button>
          </DialogClose>
          <DialogClose>
            <Button onClick={() => deleteFavoriteMutation.mutate({ id })}>Remove</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default RemoveFavoriteDialog
