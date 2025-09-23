import React, { useState } from "react"
import { Ellipsis, Pen, Trash } from "lucide-react"

import Button from "~/components/ui/Button"
import { Dialog, DialogTrigger } from "~/components/ui/Dialog"
import { Popover, PopoverContent, PopoverTrigger } from "~/components/ui/Popover"

import { TraderType } from "@shotgun/types"
import { FavoritesList } from "@shotgun/types/favorites"

import DeleteListDialog from "./DeleteListDialog"
import EditListDialog from "./EditListDialog"

type Props = {
  list: FavoritesList
  index: number
  type: TraderType
}

const FavoritesListOptionsPopover = ({ list, index, type }: Props) => {
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)

  return (
    <Dialog
      open={isEditDialogOpen || isDeleteDialogOpen}
      onOpenChange={isEditDialogOpen ? setIsEditDialogOpen : setIsDeleteDialogOpen}
    >
      <Popover>
        <PopoverTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            onClick={(e) => {
              e.stopPropagation()
            }}
          >
            <Ellipsis size={16} className="stroke-foreground-secondary" />
          </Button>
        </PopoverTrigger>

        <PopoverContent align="end">
          <div className="flex flex-col gap-2 p-1">
            <DialogTrigger
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                setIsEditDialogOpen(true)
              }}
              className="hover:bg-accent-popover flex items-center justify-between rounded-md px-4 py-2"
            >
              <p className="text-foreground-secondary">Edit</p>
              <Pen size={12} className="stroke-foreground-tertiary" />
            </DialogTrigger>

            {/* <button
              disabled
              className="hover:bg-accent-popover flex items-center justify-between rounded-md px-4 py-2"
            >
              <p className="text-foreground-secondary">Export Wallets</p>
              <Download size={12} className="stroke-foreground-tertiary" />
            </button>

            <button
              disabled
              className="hover:bg-accent-popover flex items-center justify-between rounded-md px-4 py-2"
            >
              <p className="text-foreground-secondary">Import Wallets</p>
              <Upload size={12} className="stroke-foreground-tertiary" />
            </button> */}

            <DialogTrigger
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                setIsDeleteDialogOpen(true)
              }}
              className="hover:bg-accent-popover text-destructive flex items-center justify-between rounded-md px-4 py-2"
            >
              <p>Delete</p>
              <Trash size={12} />
            </DialogTrigger>
          </div>
        </PopoverContent>
      </Popover>

      {isEditDialogOpen && (
        <EditListDialog list={list} onClose={() => setIsEditDialogOpen(false)} />
      )}

      {isDeleteDialogOpen && <DeleteListDialog list={list} index={index} type={type} />}
    </Dialog>
  )
}

export default FavoritesListOptionsPopover
