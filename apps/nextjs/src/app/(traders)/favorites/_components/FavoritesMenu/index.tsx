"use client"

import React, { useState } from "react"
import { useMutationState } from "@tanstack/react-query"
import { Ellipsis, Pen, Plus, Trash } from "lucide-react"
import { parseAsInteger, useQueryState } from "nuqs"

import useFavoritesQueryState from "../../_hooks/useFavoritesQueryState"
import {
  useDeleteListMutation,
  useGetAllFavoritesQuery,
  useGetAllListsQuery,
} from "@shotgun/hooks/favorites"

import ConnectButton from "~/components/ConnectButton"
import { DialogTrigger } from "~/components/ui/Dialog"
import { Popover, PopoverContent, PopoverTrigger } from "~/components/ui/Popover"

import { TraderType } from "@shotgun/types"
import { FavoritesList } from "@shotgun/types/favorites"
import { cn } from "@shotgun/utils"
import { useAccountStore } from "@shotgun/zustand"

import { apiBaseUrl } from "~/constants"
import AddListDialog from "./AddListDialog"
import EditListDialog from "./EditListDialog"

const Indicator = () => (
  <div className="absolute left-0 top-1/2 h-9 w-1 -translate-y-1/2 rounded-r-md bg-primary" />
)

const FavoritesMenu = () => {
  const [{ traderType }] = useFavoritesQueryState()

  const profile = useAccountStore((s) => s.profile)

  const { data: lists } = useGetAllListsQuery(apiBaseUrl, { type: traderType })
  const { data: favorites } = useGetAllFavoritesQuery(apiBaseUrl, { type: traderType })

  // TODO
  const variables = useMutationState<FavoritesList>({
    filters: { mutationKey: ["createList"], status: "pending" },
    select: (mutation) => mutation.state.variables as FavoritesList,
  })

  if (!profile)
    return (
      <div className="grid h-full place-content-center border-t border-white/[0.03]">
        <ConnectButton />
      </div>
    )

  return (
    <div className="mt-14 flex h-full w-full flex-col lg:mt-0">
      <AddListDialog type={traderType}>
        <DialogTrigger asChild className="w-full">
          <button className="flex w-full items-center gap-3 border-y border-white/[0.03] px-4 py-[10px]">
            <Plus size={16} />
            <p className="font-medium">Create new list</p>
          </button>
        </DialogTrigger>
      </AddListDialog>

      <List
        type={traderType}
        index={0}
        list={{
          _id: "All",
          name: "All",
          type: traderType,
          favorites: favorites?.map((e) => e.wallet) ?? [], // TODO check
        }}
      />

      <div className="custom-scrollbar overflow-auto">
        {lists?.map((list, index) => (
          <List key={list._id} list={list} index={index + 1} type={traderType} />
        ))}

        {variables.length > 0 && (
          <List
            type={traderType}
            className="opacity-50"
            index={lists?.length ? lists.length + 1 : 1}
            list={{
              _id: variables[0]?._id ?? "",
              favorites: [],
              type: TraderType.PERPS, //TODO
              name: variables[0]?.name ?? "",
            }}
          />
        )}
      </div>
    </div>
  )
}

type ListProps = {
  list: FavoritesList
  index: number
  type: TraderType
  className?: string
}

function List({ list, index, className, type }: ListProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [listIdx, setListIdx] = useQueryState("listIdx", parseAsInteger.withDefault(0))

  const deleteListMutation = useDeleteListMutation(apiBaseUrl, type)

  const handleClick = () => {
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

  //TODO
  const variables = useMutationState<FavoritesList>({
    filters: { mutationKey: ["updateFavoritesListMutation"], status: "pending" },
    select: (mutation) => mutation.state.variables as FavoritesList,
  })

  const isUpdating = variables.length > 0 && variables[0]?._id === list._id

  return (
    <div
      onClick={() => setListIdx((prev) => (prev === index ? null : index))}
      className={cn(
        "relative flex items-center justify-between gap-4 px-4 py-[10px]",
        { "border-t border-white/5": index !== 0 },
        listIdx === index
          ? "bg-gradient-to-r from-[rgba(255,255,255,0.02)] to-[rgba(25,24,46,0)]"
          : "cursor-pointer hover:bg-hover",
        className
      )}
    >
      {listIdx === index && <Indicator />}

      <div className="space-y-1">
        <p className={cn("text-muted-foreground", isUpdating ? "opacity-50" : "")}>
          {isUpdating ? variables[0]?.name : list.name}
        </p>
        <p className="text-muted-foreground">
          {list.favorites.length} Trader{list.favorites.length === 1 ? "" : "s"}
        </p>
      </div>

      {index > 0 && (
        <Popover open={isOpen} onOpenChange={setIsOpen}>
          <PopoverTrigger onClick={(e) => e.stopPropagation()} className="group p-[10px]">
            <Ellipsis size={16} className="stroke-muted-foreground group-hover:stroke-white" />
          </PopoverTrigger>

          <PopoverContent align="end" className="!p-1">
            <div className="flex flex-col">
              <EditListDialog id={list._id} name={list.name} onSubmitClick={() => setIsOpen(false)}>
                <DialogTrigger
                  onClick={(e) => e.stopPropagation()}
                  className="flex w-full items-center justify-between gap-2 rounded-md p-3 text-muted-foreground hover:bg-white/[0.02] hover:text-white"
                >
                  <p>Rename</p>
                  <Pen size={16} />
                </DialogTrigger>
              </EditListDialog>

              <button
                onClick={(e) => {
                  e.stopPropagation()
                  handleClick()
                }}
                className="flex items-center justify-between gap-2 rounded-md p-3 text-muted-foreground hover:bg-white/[0.02] hover:text-white"
              >
                <p className="text-[#F47180]">Delete</p>
                <Trash size={16} className="stroke-[#F47180]" />
              </button>
            </div>
          </PopoverContent>
        </Popover>
      )}
    </div>
  )
}

export default FavoritesMenu
