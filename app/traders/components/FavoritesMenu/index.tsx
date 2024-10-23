"use client"

import React, { useState } from "react"
import { Ellipsis, Trash2 } from "lucide-react"

import { Popover, PopoverContent, PopoverTrigger } from "~/components/ui/Popover"

import { cn } from "~/utils"
import useDeleteFavoritesListMutation from "../../hooks/favorites/useDeleteFavoritesListMutation"
import useGetFavoritesList from "../../hooks/favorites/useGetFavoritesList"
import AddListDialog from "./AddListDialog"
import EditListDialog from "./EditListDialog"

const Indicator = () => (
  <div className="absolute left-0 top-1/2 h-9 w-1 -translate-y-1/2 rounded-r-md bg-primary" />
)

const FavoritesMenu = () => {
  const [selected, setSelected] = useState(0)

  const { data } = useGetFavoritesList() //TODO: skeleton loader

  const { mutate: deleteMutation } = useDeleteFavoritesListMutation()

  return (
    <div className="flex h-full w-full flex-col">
      <AddListDialog />

      {data?.map((entry, index) => (
        <div
          key={entry.id}
          onClick={() => setSelected(index)}
          className={cn(
            "relative flex items-center justify-between px-4 py-3",
            { "border-t border-border-secondary": index !== 0 },
            selected === index
              ? "bg-gradient-to-r from-[rgba(217,251,205,0.05)] to-[rgba(23,26,43,0.05)]"
              : "cursor-pointer hover:bg-hover"
          )}
        >
          {selected === index && <Indicator />}

          <div>
            <p>
              {entry.name} <span className="text-destructive-focus">Perps</span>
            </p>
            <p className="text-text-secondary">{entry.list_users.length} Traders</p>
          </div>

          <Popover>
            <PopoverTrigger onClick={(e) => e.stopPropagation()}>
              <button className="group p-1">
                <Ellipsis size={16} className="stroke-text-secondary group-hover:stroke-white" />
              </button>
            </PopoverTrigger>

            <PopoverContent align="end" className="!p-0">
              <div className="flex flex-col">
                <EditListDialog listId={entry.id} name={entry.name} />

                <button
                  onClick={() => deleteMutation({ listId: entry.id })}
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
  )
}

export default FavoritesMenu
