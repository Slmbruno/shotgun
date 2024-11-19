"use client"

import React from "react"
import { useMutationState } from "@tanstack/react-query"
import { Ellipsis, Plus, Trash2 } from "lucide-react"
import { parseAsInteger, useQueryState } from "nuqs"

import { AddFavoritesMutationInputArgs } from "../../hooks/favorites/useAddFavoritesListMutation"
import useDeleteFavoritesListMutation from "../../hooks/favorites/useDeleteFavoritesListMutation"
import useGetFavoritesLists from "../../hooks/favorites/useGetFavoritesLists"
import { UpdateFavoritesListMutationInputArgs } from "../../hooks/favorites/useUpdateFavoritesListMutation"

import ConnectButton from "~/components/ConnectButton"
import { DialogTrigger } from "~/components/ui/Dialog"
import { Popover, PopoverContent, PopoverTrigger } from "~/components/ui/Popover"

import { useAccountStore } from "~/stores"
import { cn } from "~/utils"
import { FavoritesList } from "../../types"
import AddListDialog from "./AddListDialog"
import EditListDialog from "./EditListDialog"

const Indicator = () => (
  <div className="absolute left-0 top-1/2 h-9 w-1 -translate-y-1/2 rounded-r-md bg-primary" />
)

const FavoritesMenu = () => {
  const { data: favoritesLists } = useGetFavoritesLists()

  const wallet = useAccountStore((s) => s.wallet)
  const variables = useMutationState<AddFavoritesMutationInputArgs>({
    filters: { mutationKey: ["addFavoritesListMutation"], status: "pending" },
    select: (mutation) => mutation.state.variables as AddFavoritesMutationInputArgs,
  })

  if (!wallet)
    return (
      <div className="grid h-full place-content-center border-t border-border-background">
        <ConnectButton />
      </div>
    )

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
        {favoritesLists?.map((list, index) => <List key={list.id} list={list} index={index} />)}

        {variables.length > 0 && (
          <List
            className="opacity-50"
            index={(favoritesLists?.length ?? 0) + 1}
            list={{ id: "", list_users: [], name: variables[0].name, wallet_address: "" }}
          />
        )}
      </div>
    </div>
  )
}

type ListProps = {
  list: FavoritesList
  index: number
  className?: string
}

function List({ list, index, className }: ListProps) {
  const [listIdx, setListIdx] = useQueryState("listIdx", parseAsInteger.withDefault(0))

  const deleteMutation = useDeleteFavoritesListMutation()

  const handleClick = () => {
    // e.preventDefault()

    deleteMutation.mutate(
      { listId: list.id },
      {
        onSettled: () => {
          //TODO: not working
          if (listIdx === index) {
            setListIdx(0)
          }
        },
      }
    )
  }

  const variables = useMutationState<UpdateFavoritesListMutationInputArgs>({
    filters: { mutationKey: ["updateFavoritesListMutation"], status: "pending" },
    select: (mutation) => mutation.state.variables as UpdateFavoritesListMutationInputArgs,
  })

  const isUpdating = variables.length > 0 && variables[0].listId === list.id

  return (
    <div
      key={list.id}
      onClick={() => setListIdx(index)}
      className={cn(
        "relative flex items-center justify-between px-4 py-3",
        { "border-t border-border-secondary": index !== 0 },
        listIdx === index
          ? "bg-gradient-to-r from-[rgba(217,251,205,0.05)] to-[rgba(23,26,43,0.05)]"
          : "cursor-pointer hover:bg-hover",
        className
      )}
    >
      {listIdx === index && <Indicator />}

      <div>
        <p className={cn(isUpdating ? "opacity-50" : "")}>
          {isUpdating ? variables[0].name : list.name}
        </p>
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
              onClick={handleClick}
              className="flex items-center gap-2 p-3 text-text-secondary hover:text-white"
            >
              <Trash2 size={16} />
              <p>Delete</p>
            </button>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  )
}

export default FavoritesMenu
