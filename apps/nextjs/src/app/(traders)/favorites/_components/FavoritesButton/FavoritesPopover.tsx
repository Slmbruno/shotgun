import React, { useMemo, useState } from "react"
import { Plus, Search, Trash } from "lucide-react"

import { useDeleteFavoriteMutation } from "@shotgun/hooks/favorites"

import UserAvatar from "~/app/(traders)/perps/_components/UserAvatar"
import { Checkbox, Input } from "~/components/ui"
import Button, { buttonVariants } from "~/components/ui/Button"
import { DialogTrigger } from "~/components/ui/Dialog"
import { PopoverContent } from "~/components/ui/Popover"

import { TraderType } from "@shotgun/types"
import { Favorite, FavoritesList } from "@shotgun/types/favorites"
import { cn } from "@shotgun/utils"
import { formatAddress } from "@shotgun/utils/format"

import { apiBaseUrl } from "~/constants"
import AddListDialog from "../FavoritesMenu/AddListDialog"

type Props = {
  traderAddress: string
  type: TraderType
  lists: FavoritesList[]
  selectedLists: Set<string>
  onListChange: (listId: string) => void
  favoriteTrader: Favorite | null
}

const FavoritesPopover = ({
  traderAddress,
  type,
  lists,
  selectedLists,
  onListChange,
  favoriteTrader,
}: Props) => {
  const [inputValue, setInputValue] = useState("")

  const { mutate: deleteFavoriteMutation } = useDeleteFavoriteMutation(apiBaseUrl, { type })

  const filteredLists = useMemo(
    () =>
      lists.filter((list) =>
        inputValue === "" ? true : list.name.toLowerCase().includes(inputValue.toLowerCase())
      ),
    [lists, inputValue]
  )

  return (
    <PopoverContent align="start" className="h-80" onClick={(e) => e.stopPropagation()}>
      <div className="border-border flex items-center justify-between border-b px-3 py-2">
        <div className="flex items-center gap-2">
          <UserAvatar size={32} address={traderAddress} volume={0} hasOpenTrade={false} />
          <p>{formatAddress(traderAddress)}</p>
        </div>

        {favoriteTrader && (
          <Button
            variant="ghost"
            size="icon"
            onClick={() => {
              deleteFavoriteMutation({ id: favoriteTrader._id })
            }}
          >
            <Trash size={16} />
          </Button>
        )}
      </div>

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

      <div className="p-2">
        <AddListDialog type={type}>
          <DialogTrigger className={cn(buttonVariants({ variant: "outline" }), "w-full")}>
            <Plus size={16} className="stroke-text-secondary" />
            <p>New list</p>
          </DialogTrigger>
        </AddListDialog>
      </div>

      <div className="custom-scrollbar divide-border flex flex-1 flex-col divide-y overflow-auto">
        {filteredLists.map((list) => (
          <ListItem
            key={list._id}
            list={list}
            isChecked={selectedLists.has(list._id)}
            onChange={onListChange}
          />
        ))}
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
      <div className="space-y-1 text-left">
        <p>{list.name}</p>
        <p className="text-muted-foreground">{list.favorites.length} Traders</p>
      </div>

      <Checkbox checked={isChecked} onCheckedChange={() => onChange(list._id)} />
    </div>
  )
}

export default FavoritesPopover
