import React, { useMemo, useState } from "react"
import { Plus, Search, Star } from "lucide-react"

import {
  useAddToListMutation,
  useDeleteFavoriteMutation,
  useGetAllFavoritesQuery,
  useRemoveFromListMutation,
} from "@shotgun/hooks/favorites"

import { Checkbox, Input } from "~/components/ui"
import Button, { buttonVariants } from "~/components/ui/Button"
import { DialogTrigger } from "~/components/ui/Dialog"
import { PopoverContent } from "~/components/ui/Popover"

import { TraderType } from "@shotgun/types"
import { Favorite, FavoritesList } from "@shotgun/types/favorites"
import { cn } from "@shotgun/utils"

import { apiBaseUrl } from "~/constants"
import AddListDialog from "../FavoritesMenu/AddListDialog"

type Props = {
  traderAddress: string
  type: TraderType
  lists: FavoritesList[]
  favoriteTrader: Favorite | null
  onClose: () => void
}

const FavoritesPopover = ({ type, lists, favoriteTrader, onClose }: Props) => {
  const [inputValue, setInputValue] = useState("")
  const [isChecked, setIsChecked] = useState(true)

  const { data: favorites } = useGetAllFavoritesQuery(apiBaseUrl, { type })

  const { mutate: deleteFavoriteMutation } = useDeleteFavoriteMutation(apiBaseUrl, { type })
  const { mutate: addUserToListMutation } = useAddToListMutation(apiBaseUrl, { type })
  const { mutate: deleteUserFromListMutation } = useRemoveFromListMutation(apiBaseUrl, { type })

  const initiallySelectedLists = useMemo(() => {
    return new Set(
      lists
        .filter((list) => list.favorites.includes(favoriteTrader?._id ?? ""))
        .map((list) => list._id)
    )
  }, [lists, favoriteTrader?._id])
  const [selectedLists, setSelectedLists] = useState<Set<string>>(initiallySelectedLists)

  const filteredLists = useMemo(
    () =>
      lists.filter((list) =>
        inputValue === "" ? true : list.name.toLowerCase().includes(inputValue.toLowerCase())
      ),
    [lists, inputValue]
  )

  const handleListChange = (listId: string) => {
    setSelectedLists((prev) => {
      const next = new Set(prev)
      if (next.has(listId)) {
        next.delete(listId)
      } else {
        next.add(listId)
      }
      return next
    })
  }

  const handleSave = () => {
    if (favoriteTrader) {
      lists.forEach((list) => {
        const isSelected = selectedLists.has(list._id)
        const wasInitiallySelected = initiallySelectedLists.has(list._id)
        const mutationArgs = { id: list._id, favorite_id: favoriteTrader._id }

        if (isSelected && !wasInitiallySelected) {
          addUserToListMutation(mutationArgs)
        } else if (!isSelected && wasInitiallySelected) {
          deleteUserFromListMutation(mutationArgs)
        }
      })
    }

    if (!isChecked) {
      deleteFavoriteMutation({ id: favoriteTrader?._id ?? "" })
    }

    onClose()
  }

  return (
    <PopoverContent align="start" className="h-80" onClick={(e) => e.stopPropagation()}>
      <p className="border-border border-b px-3 py-2 text-xs font-medium">Saved In</p>

      {lists.length > 5 && (
        <div className="border-border border-b p-2">
          <Input
            placeholder="Search for a list"
            prefix={<Search className="size-4" />}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
          />
        </div>
      )}

      <ListItem
        list={{
          _id: "All Favorites",
          name: "All Favorites",
          type: "PERPS",
          favorites: favorites?.map((favorite) => favorite._id) ?? [],
        }}
        isChecked={isChecked}
        onChange={() => {
          if (isChecked) {
            setIsChecked(false)
            setSelectedLists(new Set())
            return
          }

          setIsChecked(true)
        }}
      />

      <div className="border-border flex items-center justify-between border-y py-1 pr-1 pl-3">
        <div className="flex items-center gap-1.5">
          <Star size={16} className="stroke-muted-foreground" />
          <p className="text-xs font-medium">My Favorites Lists</p>
        </div>

        <AddListDialog type={type}>
          <DialogTrigger className={cn(buttonVariants({ variant: "ghost", size: "icon" }))}>
            <Plus size={16} className="stroke-foreground" />
          </DialogTrigger>
        </AddListDialog>
      </div>

      <div className="custom-scrollbar flex flex-1 flex-col overflow-auto">
        {filteredLists.map((list) => (
          <ListItem
            key={list._id}
            list={list}
            isChecked={selectedLists.has(list._id)}
            onChange={handleListChange}
          />
        ))}
      </div>

      <div className="border-border border-t p-2">
        <Button variant="secondary" className="w-full" onClick={handleSave}>
          Save
        </Button>
      </div>
    </PopoverContent>
  )
}

function ListItem({
  list,
  onChange,
  isChecked,
}: {
  list: FavoritesList
  isChecked: boolean
  onChange: (listId: string) => void
}) {
  return (
    <div className="flex items-center justify-between rounded-sm px-3 py-2">
      <div className="space-y-1 text-left text-xs">
        <p>{list.name}</p>
        <p className="text-muted-foreground">{list.favorites.length} Traders</p>
      </div>

      <Checkbox checked={isChecked} onCheckedChange={() => onChange(list._id)} />
    </div>
  )
}

export default FavoritesPopover
