"use client"

import React, { useState } from "react"
import { useMutationState } from "@tanstack/react-query"
import { Ellipsis, Pen, Plus, Trash2 } from "lucide-react"
import { parseAsInteger, useQueryState } from "nuqs"

import { useDeleteListMutation, useGetFavorites, useGetUserLists } from "../../_hooks"
import { AddFavoritesMutationInputArgs } from "../../_hooks/useCreateListMutation"
import { UpdateFavoritesListMutationInputArgs } from "../../_hooks/useUpdateListMutation"

import ConnectButton from "~/components/ConnectButton"
import { DialogTrigger } from "~/components/ui/Dialog"
import { Popover, PopoverContent, PopoverTrigger } from "~/components/ui/Popover"

import { cn } from "@shotgun/utils"
import { useAccountStore } from "@shotgun/zustand"

import { FavoritesList } from "../../types"
import AddListDialog from "./AddListDialog"
import EditListDialog from "./EditListDialog"

const Indicator = () => (
  <div className="absolute left-0 top-1/2 h-9 w-1 -translate-y-1/2 rounded-r-md bg-primary" />
)

const FavoritesMenu = () => {
  const wallet = useAccountStore((s) => s.wallet)

  const { data: favorites } = useGetFavorites()
  const { data: userLists } = useGetUserLists()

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
          <button className="flex w-full items-center gap-3 border-y border-border-background px-4 py-[10px]">
            <Plus size={16} />
            <p className="font-medium">Create new list</p>
          </button>
        </DialogTrigger>
      </AddListDialog>

      <List
        index={0}
        list={{
          id: "All",
          favorite_users_list: favorites?.map((e) => e.user_wallet_address) ?? [], // TODO check
          favorite_list_name: "All",
          owner_wallet_address: wallet.address,
        }}
      />

      <div className="custom-scrollbar overflow-auto">
        {userLists?.map((list, index) => <List key={list.id} list={list} index={index + 1} />)}

        {variables.length > 0 && (
          <List
            className="opacity-50"
            index={userLists?.length ? userLists.length + 1 : 1}
            list={{
              id: "",
              favorite_users_list: [],
              favorite_list_name: variables[0]?.name ?? "",
              owner_wallet_address: wallet.address,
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
  className?: string
}

function List({ list, index, className }: ListProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [listIdx, setListIdx] = useQueryState("listIdx", parseAsInteger.withDefault(0))

  const deleteListMutation = useDeleteListMutation()

  const handleClick = () => {
    deleteListMutation.mutate(
      { listId: list.id },
      {
        onSuccess: () => {
          if (listIdx === index) {
            void setListIdx(0)
          }
        },
      }
    )
  }

  const variables = useMutationState<UpdateFavoritesListMutationInputArgs>({
    filters: { mutationKey: ["updateFavoritesListMutation"], status: "pending" },
    select: (mutation) => mutation.state.variables as UpdateFavoritesListMutationInputArgs,
  })

  const isUpdating = variables.length > 0 && variables[0]?.listId === list.id

  return (
    <div
      onClick={() => setListIdx((prev) => (prev === index ? null : index))}
      className={cn(
        "relative flex items-center justify-between gap-4 px-4 py-[10px]",
        { "border-t border-white/5": index !== 0 },
        listIdx === index
          ? "bg-gradient-to-r from-[rgba(100,233,247,0.05)] to-[rgba(100,233,247,0)]"
          : "cursor-pointer hover:bg-hover",
        className
      )}
    >
      {listIdx === index && <Indicator />}

      <div className="space-y-1">
        <p className={cn("text-[#C7CDDA]", isUpdating ? "opacity-50" : "")}>
          {isUpdating ? variables[0]?.name : list.favorite_list_name}
        </p>
        <p className="text-[#777E8C]">
          {list.favorite_users_list.length} Trader{list.favorite_users_list.length === 1 ? "" : "s"}
        </p>
      </div>

      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger onClick={(e) => e.stopPropagation()} className="group p-[10px]">
          <Ellipsis size={16} className="stroke-[#ABAEB9] group-hover:stroke-white" />
        </PopoverTrigger>

        <PopoverContent align="end" className="!p-0">
          <div className="flex flex-col">
            <EditListDialog
              listId={list.id}
              name={list.favorite_list_name}
              onSubmitClick={() => setIsOpen(false)}
            >
              <DialogTrigger
                onClick={(e) => e.stopPropagation()}
                className="flex w-full items-center gap-2 p-3 text-text-secondary hover:text-white"
              >
                <Pen size={16} />
                <p>Rename</p>
              </DialogTrigger>
            </EditListDialog>

            <button
              onClick={(e) => {
                e.stopPropagation()
                handleClick()
              }}
              className="flex items-center gap-2 p-3 text-text-secondary hover:text-white"
            >
              <Trash2 size={16} className="stroke-[#EB7678]" />
              <p>Delete</p>
            </button>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  )
}

export default FavoritesMenu
