"useClient"

import React, { MouseEvent, useEffect, useMemo, useState } from "react"
import { Popover } from "@radix-ui/react-popover"
import { Separator } from "@radix-ui/react-separator"
import { Check, Edit, Plus, Search, Star } from "lucide-react"
import { toast } from "sonner"

import useAddUserToListMutation from "../../hooks/favorites/useAddUserToListMutation"
import useCreateFavoriteUserMutation from "../../hooks/favorites/useCreateFavoriteUserMutation"
import useGetFavorites from "../../hooks/favorites/useGetFavorites"
import useGetUserLists from "../../hooks/favorites/useGetUserLists"
import useUpdateUserMutation from "../../hooks/favorites/useUpdateUserMutation"
import useDeleteUserFromListMutation from "~/app/traders/hooks/favorites/useDeleteUserFromListMutation"

import AddListDialog from "~/app/traders/components/FavoritesMenu/AddListDialog"
import { Button, Input } from "~/components/ui"
import { DialogTrigger } from "~/components/ui/Dialog"
import { PopoverContent, PopoverTrigger } from "~/components/ui/Popover"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { FavoritesList } from "~/app/traders/types"
import { useAccountStore } from "~/stores"
import { cn } from "~/utils"
import { formatAddress } from "~/utils/format"
import RemoveFavoriteDialog from "./RemoveFavoriteDialog"

type Props = {
  traderAddress: string
  size?: number
  tableContainerRef?: React.RefObject<HTMLDivElement>
}

const FavoritesButton = ({ traderAddress, size = 20, tableContainerRef }: Props) => {
  const [isOpen, setIsOpen] = useState(false)
  const [inputValue, setInputValue] = useState("")
  const [selectedLists, setSelectedLists] = useState<string[]>([])

  const { data: favorites } = useGetFavorites()
  const { data: favoritesLists } = useGetUserLists()

  const { mutate: createNewFavoriteUserMutation } = useCreateFavoriteUserMutation()

  const updateUserMutation = useUpdateUserMutation()
  const addUserToListMutation = useAddUserToListMutation()
  const deleteUserFromListMutation = useDeleteUserFromListMutation()

  const wallet = useAccountStore((s) => s.wallet)

  const isFavorite = useMemo(() => {
    if (!favorites || favorites.length === 0) return false

    return favorites.some(({ user_wallet_address }) => user_wallet_address === traderAddress)
  }, [favorites, traderAddress])

  const initialSelectedLists = useMemo(() => {
    return (
      favoritesLists
        ?.filter((list) => list.favorite_users_list.includes(traderAddress))
        .map((list) => list.id) || []
    )
  }, [traderAddress, favoritesLists])

  useMemo(() => {
    setSelectedLists(initialSelectedLists)
  }, [initialSelectedLists])

  const [name, setName] = useState(
    favorites?.find((e) => e.user_wallet_address === traderAddress)?.user_name || traderAddress
  )

  const hasChanges = useMemo(() => {
    const selectedSet = new Set(selectedLists)
    const initialSet = new Set(initialSelectedLists)

    if (name !== "") return true

    if (selectedSet.size !== initialSet.size) return true

    for (const id in selectedSet) {
      if (!initialSet.has(id)) return true
    }

    return false
  }, [selectedLists, initialSelectedLists, name])

  const handleFavoritesClick = async (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation()
    e.preventDefault()

    if (!wallet) {
      toast.info("Connect a wallet to proceed!")
      return
    }

    if (isFavorite) {
      setIsOpen(!isOpen)
      return
    }

    createNewFavoriteUserMutation({ userAddress: traderAddress })
  }

  const handleClick = (
    e: React.MouseEvent<HTMLButtonElement, globalThis.MouseEvent>,
    list: FavoritesList
  ) => {
    e.stopPropagation()
    e.preventDefault()

    setSelectedLists((prev) =>
      prev.includes(list.id) ? prev.filter((id) => id !== list.id) : [...prev, list.id]
    )
  }

  const handleSubmit = () => {
    const selectedSet = new Set(selectedLists)
    const initialSet = new Set(initialSelectedLists)
    //TODO PROMISE.ALL
    favoritesLists?.forEach((list) => {
      const isSelected = selectedSet.has(list.id)
      const wasInitiallySelected = initialSet.has(list.id)

      const listDetails = { listId: list.id, userAddress: traderAddress }

      if (isSelected && !wasInitiallySelected) {
        addUserToListMutation.mutate(listDetails)
      } else if (!isSelected && wasInitiallySelected) {
        deleteUserFromListMutation.mutate(listDetails)
      }
    })

    const user = favorites?.find((e) => e.user_wallet_address === traderAddress)

    if (user && name && user.user_name !== name) {
      updateUserMutation.mutate({ userAddress: user.user_wallet_address, name })
      setName("")
    }

    setIsOpen(false)
  }

  // Close popover on container scroll
  useEffect(() => {
    if (!tableContainerRef || !tableContainerRef.current || !isOpen) return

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
            className="group grid place-content-center"
            asChild
            onClick={(e) => handleFavoritesClick(e)}
          >
            <button>
              <Star
                size={size}
                className={cn("stroke-text-muted group-hover:stroke-primary", {
                  ["fill-primary stroke-primary"]: isFavorite,
                })}
              />
            </button>
          </PopoverTrigger>
        </TooltipTrigger>

        <TooltipContent>
          <p>Add to Favorites</p>
        </TooltipContent>
      </Tooltip>

      <PopoverContent align="start" className="p-1" onClick={(e) => e.stopPropagation()}>
        <div className="p-1">
          <Input
            value={name}
            className="!bg-hover-secondary"
            sufix={<Edit className="size-3" />}
            placeholder={formatAddress(traderAddress)}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <Input
          inputSize="small"
          placeholder="Find a list"
          prefix={<Search className="size-4" />}
          value={inputValue}
          className="my-2 !rounded-md"
          onChange={(e) => setInputValue(e.target.value)}
        />

        <AddListDialog>
          <DialogTrigger asChild>
            <button className="flex w-full items-center gap-2 rounded p-2 hover:bg-hover-surface1">
              <Plus size={16} className="stroke-text-secondary" />
              <p>New list</p>
            </button>
          </DialogTrigger>
        </AddListDialog>

        <Separator className="!bg-background-surface1" />

        <div className="custom-scrollbar flex h-36 flex-col overflow-auto shadow-inner">
          {favoritesLists
            ?.filter((list) =>
              inputValue === ""
                ? true
                : list.favorite_list_name.toLowerCase().includes(inputValue.toLowerCase())
            )
            .map((list) => (
              <button
                key={list.id}
                onClick={(e) => handleClick(e, list)}
                className="flex items-center justify-between rounded p-2 hover:bg-hover-surface1"
              >
                <p>{list.favorite_list_name}</p>

                {selectedLists.includes(list.id) && <Check size={16} className="stroke-primary" />}
              </button>
            ))}
        </div>

        <div className="mt-1 flex justify-between gap-2 p-1">
          <RemoveFavoriteDialog
            address={traderAddress}
            lists={
              favoritesLists?.filter((e) => e.favorite_users_list.includes(traderAddress)) || []
            }
          />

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
