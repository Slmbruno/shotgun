import React, { useState } from "react"
import { Download, Ellipsis, Pen, Trash, Upload } from "lucide-react"

import { useKolsDataQuery } from "@shotgun/hooks"
import { useGetAllFavoritesQuery } from "@shotgun/hooks/favorites"

import Button from "~/components/ui/Button"
import { Dialog, DialogTrigger } from "~/components/ui/Dialog"
import { Popover, PopoverContent, PopoverTrigger } from "~/components/ui/Popover"

import { TraderType } from "@shotgun/types"
import { FavoritesList } from "@shotgun/types/favorites"

import { apiBaseUrl } from "~/constants"
import { exportWallets } from "../../utils"
import ImportFavoriteWalletsDialog from "../ImportFavoriteWalletsDialog"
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
  const [isImportDialogOpen, setIsImportDialogOpen] = useState(false)

  const { data: favorites } = useGetAllFavoritesQuery(apiBaseUrl, { type })

  const { kols } = useKolsDataQuery(apiBaseUrl)

  return (
    <Dialog
      open={isEditDialogOpen || isDeleteDialogOpen || isImportDialogOpen}
      onOpenChange={
        isEditDialogOpen
          ? setIsEditDialogOpen
          : isDeleteDialogOpen
            ? setIsDeleteDialogOpen
            : setIsImportDialogOpen
      }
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

            <button
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                exportWallets(list, favorites, kols)
              }}
              className="hover:bg-accent-popover flex items-center justify-between rounded-md px-4 py-2"
            >
              <p className="text-foreground-secondary">Export Wallets</p>
              <Download size={12} className="stroke-foreground-tertiary" />
            </button>

            <button
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                setIsImportDialogOpen(true)
              }}
              className="hover:bg-accent-popover flex items-center justify-between rounded-md px-4 py-2"
            >
              <p className="text-foreground-secondary">Import Wallets</p>
              <Upload size={12} className="stroke-foreground-tertiary" />
            </button>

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

      {isImportDialogOpen && (
        <ImportFavoriteWalletsDialog
          onClose={() => setIsImportDialogOpen(false)}
          initialSelectedListId={list._id}
        />
      )}
    </Dialog>
  )
}

export default FavoritesListOptionsPopover
