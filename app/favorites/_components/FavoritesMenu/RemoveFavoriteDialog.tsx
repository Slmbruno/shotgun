import React from "react"
import { Trash } from "lucide-react"

import useDeleteUserMutation from "~/app/traders/hooks/favorites/useDeleteUserMutation"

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

import { FavoritesList } from "~/app/traders/types"

type Props = {
  lists: FavoritesList[]
  address: string
}
const RemoveFavoriteDialog = ({ lists, address }: Props) => {
  const deleteUserMutation = useDeleteUserMutation()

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
                <p key={list.id} className="p-2 text-text-muted">
                  - {list.favorite_list_name}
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
            <Button onClick={() => deleteUserMutation.mutate({ userAddress: address })}>
              Remove
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default RemoveFavoriteDialog
