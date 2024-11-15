"use client"

import React from "react"
import { Ellipsis, Plus, Trash2 } from "lucide-react"
import { parseAsInteger, useQueryState } from "nuqs"

import useDeleteFavoritesListMutation from "../../hooks/favorites/useDeleteFavoritesListMutation"
import useGetFavoritesList from "../../hooks/favorites/useGetFavoritesList"

import { DialogTrigger } from "~/components/ui/Dialog"
import { Popover, PopoverContent, PopoverTrigger } from "~/components/ui/Popover"

import { cn } from "~/utils"
import AddListDialog from "./AddListDialog"
import EditListDialog from "./EditListDialog"

const Indicator = () => (
  <div className="absolute left-0 top-1/2 h-9 w-1 -translate-y-1/2 rounded-r-md bg-primary" />
)

const FavoritesMenu = () => {
  const [listIdx, setListIdx] = useQueryState("listIdx", parseAsInteger.withDefault(0))
  const { data: favoritesLists } = useGetFavoritesList()

  const { mutate: deleteMutation } = useDeleteFavoritesListMutation()

  return (
    <div className="flex h-full w-full flex-col">
      <AddListDialog>
        <DialogTrigger asChild className="w-full">
          <button className="flex w-full items-center gap-2 border-y border-border-background px-3 py-4 text-primary-dark hover:bg-hover">
            <Plus size={20} />
            <p>Add List</p>
          </button>
        </DialogTrigger>
      </AddListDialog>

      <div className="custom-scrollbar overflow-auto">
        {favoritesLists?.map((list, index) => (
          <div
            key={list.id}
            onClick={() => setListIdx(index)}
            className={cn(
              "relative flex items-center justify-between px-4 py-3",
              { "border-t border-border-secondary": index !== 0 },
              listIdx === index
                ? "bg-gradient-to-r from-[rgba(217,251,205,0.05)] to-[rgba(23,26,43,0.05)]"
                : "cursor-pointer hover:bg-hover"
            )}
          >
            {listIdx === index && <Indicator />}

            <div>
              <p>{list.name}</p>
              <p className="text-text-secondary">
                {list.list_users.length} Trader{list.list_users.length === 1 ? "" : "s"}
              </p>
            </div>

            <Popover>
              <PopoverTrigger onClick={(e) => e.stopPropagation()}>
                <button className="group p-1">
                  <Ellipsis size={16} className="stroke-text-secondary group-hover:stroke-white" />
                </button>
              </PopoverTrigger>

              <PopoverContent align="end" className="!p-0">
                <div className="flex flex-col">
                  <EditListDialog listId={list.id} name={list.name} />

                  <button
                    onClick={() => deleteMutation({ listId: list.id })}
                    className="flex items-center gap-2 p-3 text-text-secondary hover:text-white"
                  >
                    <Trash2 size={16} />
                    <p>Delete</p>
                  </button>
                </div>
              </PopoverContent>
            </Popover>
          </div>
        ))}
      </div>
    </div>
  )
}

export default FavoritesMenu
