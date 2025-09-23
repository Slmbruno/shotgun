"use client"

import React from "react"
import { useMutationState } from "@tanstack/react-query"
import { parseAsInteger, useQueryState } from "nuqs"

import useFavoritesQueryState from "../../_hooks/useFavoritesQueryState"
import { useGetAllFavoritesQuery, useGetAllListsQuery } from "@shotgun/hooks/favorites"

import LoginDialog from "~/components/LoginDialog"
import { Button } from "~/components/ui"
import { DialogTrigger } from "~/components/ui/Dialog"

import { TraderType } from "@shotgun/types"
import { FavoritesList } from "@shotgun/types/favorites"
import { cn } from "@shotgun/utils"
import { useAccountStore } from "@shotgun/zustand"

import { apiBaseUrl } from "~/constants"
import AddListDialog from "./AddListDialog"
import FavoritesListOptionsPopover from "./FavoritesListOptionsPopover"

const Indicator = () => (
  <div className="bg-primary absolute top-1/2 left-0 h-9 w-1 -translate-y-1/2 rounded-r-md" />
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
      <div className="grid h-full place-content-center border-t">
        <LoginDialog />
      </div>
    )

  return (
    <div className="flex size-full flex-col lg:mt-0">
      <List
        type={traderType}
        index={0}
        list={{
          _id: "All Favorites",
          name: "All Favorites",
          type: traderType,
          favorites: favorites?.map((e) => e.wallet) ?? [], // TODO check
        }}
      />

      <div className="custom-scrollbar h-full overflow-auto">
        {lists?.length === 0 && (
          <div className="flex size-full flex-col items-center justify-center gap-2">
            <p className="text-base font-semibold">No custom lists found</p>
            <p className="text-foreground-tertiary mb-4">
              You haven't created any custom lists yet
            </p>

            <AddListDialog type={traderType}>
              <DialogTrigger asChild>
                <Button size="sm">New List</Button>
              </DialogTrigger>
            </AddListDialog>
          </div>
        )}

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
  const [listIdx, setListIdx] = useQueryState("listIdx", parseAsInteger.withDefault(0))

  return (
    <div
      onClick={() => setListIdx((prev) => (prev === index ? null : index))}
      className={cn(
        "relative flex items-center justify-between gap-4 border-b border-white/5 px-4 py-[10px]",
        listIdx === index
          ? "from-primary/[0.06] to-background/0 bg-linear-to-r"
          : "hover:bg-accent cursor-pointer",
        className
      )}
    >
      {listIdx === index && <Indicator />}

      <div className="space-y-1">
        <p>{list.name}</p>
        <p className="text-foreground-tertiary">
          {list.favorites.length} Trader{list.favorites.length === 1 ? "" : "s"}
        </p>
      </div>

      {index > 0 && <FavoritesListOptionsPopover list={list} index={index} type={type} />}
    </div>
  )
}

export default FavoritesMenu
