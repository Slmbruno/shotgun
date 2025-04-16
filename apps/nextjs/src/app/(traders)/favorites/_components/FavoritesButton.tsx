"useClient"

import React, { MouseEvent, useEffect, useMemo, useState } from "react"
import { Popover } from "@radix-ui/react-popover"
import { Separator } from "@radix-ui/react-separator"
import { cva } from "class-variance-authority"
import { Check, Edit, Plus, Search, Star } from "lucide-react"
import { toast } from "sonner"

import {
  useAddToListMutation,
  useCreateFavoriteMutation,
  useGetAllFavoritesQuery,
  useGetAllListsQuery,
  useRemoveFromListMutation,
  useUpdateFavoriteMutation,
} from "@shotgun/hooks/favorites"

import { Button, Input } from "~/components/ui"
import { buttonVariants } from "~/components/ui/Button"
import { DialogTrigger } from "~/components/ui/Dialog"
import { PopoverContent, PopoverTrigger } from "~/components/ui/Popover"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { TraderType } from "@shotgun/types"
import { FavoritesList } from "@shotgun/types/favorites"
import { cn } from "@shotgun/utils"
import { formatAddress } from "@shotgun/utils/format"
import { useAccountStore } from "@shotgun/zustand"

import { apiBaseUrl } from "~/constants"
import AddListDialog from "./FavoritesMenu/AddListDialog"
import RemoveFavoriteDialog from "./FavoritesMenu/RemoveFavoriteDialog"

const starVariants = cva("group-hover:stroke-primary", {
  variants: {
    variant: {
      default: "fill-[#1F243C] stroke-[#30384D]",
      muted: "stroke-muted-foreground",
    },
  },
  defaultVariants: {
    variant: "default",
  },
})

type Props = {
  traderAddress: string
  name?: string
  size?: number
  type: TraderType
  tableContainerRef?: React.RefObject<HTMLDivElement>
  variant?: "default" | "muted"
}

const FavoritesButton = ({
  traderAddress,
  size = 20,
  tableContainerRef,
  name,
  type,
  variant = "default",
}: Props) => {
  const [isOpen, setIsOpen] = useState(false)
  const [newName, setNewName] = useState(name)
  const [inputValue, setInputValue] = useState("")
  const [selectedLists, setSelectedLists] = useState<string[]>([])

  const { data: lists } = useGetAllListsQuery(apiBaseUrl, { type })
  const { data: favorites } = useGetAllFavoritesQuery(apiBaseUrl, { type })
  const { mutate: createFavoriteMutation } = useCreateFavoriteMutation(apiBaseUrl, { type })

  const updateUserMutation = useUpdateFavoriteMutation(apiBaseUrl)
  const addUserToListMutation = useAddToListMutation(apiBaseUrl, { type })
  const deleteUserFromListMutation = useRemoveFromListMutation(apiBaseUrl, { type })

  const profile = useAccountStore((s) => s.profile)

  const isFavorite = useMemo(() => {
    if (!favorites || favorites.length === 0) return false

    return favorites.some(({ wallet }) => wallet === traderAddress)
  }, [favorites, traderAddress])

  const initialSelectedLists = useMemo(() => {
    return (
      lists?.filter((list) => list.favorites.includes(traderAddress)).map((list) => list._id) ?? []
    )
  }, [traderAddress, lists])

  const hasChanges = useMemo(() => {
    const selectedSet = new Set(selectedLists)
    const initialSet = new Set(initialSelectedLists)

    if (newName !== "") return true

    if (selectedSet.size !== initialSet.size) return true

    for (const id in selectedSet) {
      if (!initialSet.has(id)) return true
    }

    return false
  }, [selectedLists, initialSelectedLists, newName])

  const handleFavoritesClick = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation()
    e.preventDefault()

    if (!profile) {
      toast.info("Login to proceed!")
      return
    }

    if (isFavorite) {
      setIsOpen(!isOpen)
      return
    }

    createFavoriteMutation({ address: traderAddress })
  }

  const handleClick = (
    e: React.MouseEvent<HTMLButtonElement, globalThis.MouseEvent>,
    list: FavoritesList
  ) => {
    e.stopPropagation()
    e.preventDefault()

    setSelectedLists((prev) =>
      prev.includes(list._id) ? prev.filter((id) => id !== list._id) : [...prev, list._id]
    )
  }

  const user = useMemo(
    () => favorites?.find((favorite) => favorite.wallet === traderAddress),
    [favorites, traderAddress]
  )

  const handleSubmit = () => {
    const selectedSet = new Set(selectedLists)
    const initialSet = new Set(initialSelectedLists)

    if (!user) return

    //TODO PROMISE.ALL
    lists?.forEach((list) => {
      const isSelected = selectedSet.has(list._id)
      const wasInitiallySelected = initialSet.has(list._id)

      const inputArgs = {
        id: list._id,
        favorite_id: user._id,
      }

      if (isSelected && !wasInitiallySelected) {
        addUserToListMutation.mutate(inputArgs)
      } else if (!isSelected && wasInitiallySelected) {
        deleteUserFromListMutation.mutate(inputArgs)
      }
    })

    if (newName && user.name !== newName) {
      updateUserMutation.mutate({
        id: user._id,
        name: newName,
      })
      setNewName("")
    }

    setIsOpen(false)
  }

  // TODO: Close popover on container scroll
  useEffect(() => {
    if (!tableContainerRef?.current || !isOpen) return

    const handleScroll = () => {
      setIsOpen(false)
    }

    const container = tableContainerRef.current
    container.addEventListener("scroll", handleScroll)

    return () => {
      container.removeEventListener("scroll", handleScroll)
    }
  }, [isOpen, tableContainerRef])

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <Tooltip>
        <TooltipTrigger asChild>
          <PopoverTrigger
            className={buttonVariants({ variant: "ghost", size: "icon" })}
            asChild
            onClick={(e) => handleFavoritesClick(e)}
          >
            <Star
              size={size}
              className={cn(starVariants({ variant }), {
                ["stroke-input/[0.12] shrink-0 fill-transparent"]: !isFavorite,
                ["fill-primary/20 stroke-primary shrink-0"]: isFavorite,
              })}
            />
          </PopoverTrigger>
        </TooltipTrigger>

        <TooltipContent>
          <p>Add to Favorites</p>
        </TooltipContent>
      </Tooltip>

      <PopoverContent align="start" className="p-1" onClick={(e) => e.stopPropagation()}>
        <div className="p-1">
          <Input
            value={newName}
            className="bg-hover-secondary!"
            sufix={<Edit className="size-3" />}
            placeholder={formatAddress(traderAddress)}
            onChange={(e) => setNewName(e.target.value)}
          />
        </div>

        <Input
          inputSize="small"
          placeholder="Find a list"
          prefix={<Search className="size-4" />}
          value={inputValue}
          className="my-2 rounded-md!"
          onChange={(e) => setInputValue(e.target.value)}
        />

        <AddListDialog type={type}>
          <DialogTrigger asChild>
            <button className="hover:bg-hover-surface1 flex w-full items-center gap-2 rounded-sm p-2">
              <Plus size={16} className="stroke-text-secondary" />
              <p>New list</p>
            </button>
          </DialogTrigger>
        </AddListDialog>

        <Separator className="bg-background-surface1!" />

        <div className="custom-scrollbar flex h-36 flex-col overflow-auto shadow-inner">
          {lists
            ?.filter((list) =>
              inputValue === "" ? true : list.name.toLowerCase().includes(inputValue.toLowerCase())
            )
            .map((list) => (
              <button
                key={list._id}
                onClick={(e) => handleClick(e, list)}
                className="hover:bg-hover-surface1 flex items-center justify-between rounded-sm p-2"
              >
                <p className="text-muted-foreground">{list.name}</p>

                {selectedLists.includes(list._id) && <Check size={16} className="stroke-primary" />}
              </button>
            ))}
        </div>

        <div className="mt-1 flex justify-between gap-2 p-1">
          {user && (
            <RemoveFavoriteDialog
              id={user._id}
              type={type}
              lists={lists?.filter((e) => e.favorites.includes(traderAddress)) ?? []}
            />
          )}

          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setIsOpen(false)}>
              Cancel
            </Button>

            <Button size="sm" onClick={handleSubmit} disabled={!hasChanges}>
              Save
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}

export default FavoritesButton
