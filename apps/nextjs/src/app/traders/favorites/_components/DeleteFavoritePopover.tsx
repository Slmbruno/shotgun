import React, { useMemo, useState } from "react"
import { Check, Search } from "lucide-react"

import {
  useAddToListMutation,
  useDeleteFavoriteMutation,
  useGetAllFavoritesQuery,
  useGetAllListsQuery,
  useRemoveFromListMutation,
} from "@shotgun/hooks/favorites"

import { Input } from "~/components/ui"

import { TraderType } from "@shotgun/types"
import { Favorite, FavoritesList } from "@shotgun/types/favorites"

import { apiBaseUrl } from "~/constants"

type Props = {
  traderAddress: string
  type: TraderType
  favoriteTrader: Favorite | null
  onClose: () => void
}

const FavoritesPopover = ({ type, favoriteTrader }: Props) => {
  const [inputValue, setInputValue] = useState("")

  const { data: lists } = useGetAllListsQuery(apiBaseUrl, { type })
  const { data: favorites } = useGetAllFavoritesQuery(apiBaseUrl, { type })

  const { mutate: deleteFavoriteMutation } = useDeleteFavoriteMutation(apiBaseUrl, { type })
  const { mutate: addUserToListMutation } = useAddToListMutation(apiBaseUrl, { type })
  const { mutate: deleteUserFromListMutation } = useRemoveFromListMutation(apiBaseUrl, { type })

  const initiallySelectedLists = useMemo(() => {
    return new Set(
      lists
        ?.filter((list) => list.favorites.includes(favoriteTrader?._id ?? ""))
        .map((list) => list._id)
    )
  }, [lists, favoriteTrader?._id])
  const [selectedLists, setSelectedLists] = useState<Set<string>>(initiallySelectedLists)

  const filteredLists = useMemo(
    () =>
      lists?.filter((list) =>
        inputValue === "" ? true : list.name.toLowerCase().includes(inputValue.toLowerCase())
      ),
    [lists, inputValue]
  )

  const handleListChange = (listId: string) => {
    setSelectedLists((prev) => {
      const next = new Set(prev)
      const wasInitiallySelected = initiallySelectedLists.has(listId)
      const isCurrentlySelected = next.has(listId)

      if (isCurrentlySelected) {
        next.delete(listId)
        // If it was initially selected, remove it from the list
        if (wasInitiallySelected && favoriteTrader) {
          deleteUserFromListMutation({ id: listId, favorite_id: favoriteTrader._id })
        }
      } else {
        next.add(listId)
        // If it wasn't initially selected, add it to the list
        if (!wasInitiallySelected && favoriteTrader) {
          addUserToListMutation({ id: listId, favorite_id: favoriteTrader._id })
        }
      }
      return next
    })
  }

  return (
    <>
      {Boolean(lists?.length && lists.length > 5) && (
        <div className="border-b p-2">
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
          type: TraderType.PERPS,
          favorites: favorites?.map((favorite) => favorite._id) ?? [],
        }}
        isChecked={true}
        onChange={() => deleteFavoriteMutation({ id: favoriteTrader?._id ?? "" })}
      />

      <div className="custom-scrollbar flex flex-1 flex-col overflow-auto">
        {filteredLists?.map((list) => (
          <ListItem
            key={list._id}
            list={list}
            isChecked={selectedLists.has(list._id)}
            onChange={handleListChange}
          />
        ))}
      </div>
    </>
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
    <button
      className="hover:bg-accent-popover flex items-center justify-between rounded-sm px-3 py-2"
      onClick={() => onChange(list._id)}
    >
      <p>{list.name}</p>

      {isChecked && <Check className="stroke-positive size-4" />}
    </button>
  )
}

export default FavoritesPopover
