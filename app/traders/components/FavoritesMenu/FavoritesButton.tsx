"useClient"

import React, { MouseEvent, useEffect, useMemo, useState } from "react"
import { DialogTrigger } from "@radix-ui/react-dialog"
import { Popover } from "@radix-ui/react-popover"
import { Separator } from "@radix-ui/react-separator"
import { Check, Edit, Plus, Search, Star } from "lucide-react"
import { toast } from "sonner"

import useAddFavoritesListMutation from "../../hooks/favorites/useAddFavoritesListMutation"
import useGetFavoritesLists from "../../hooks/favorites/useGetFavoritesLists"
import useAddUserToFavoritesListMutation from "~/app/traders/hooks/favorites/useAddUserToFavoritesListMutation"
import useDeleteUserToFavoritesListMutation from "~/app/traders/hooks/favorites/useDeleteUserToFavoritesListMutation"

import AddListDialog from "~/app/traders/components/FavoritesMenu/AddListDialog"
import { Button, Input } from "~/components/ui"
import { PopoverContent, PopoverTrigger } from "~/components/ui/Popover"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { FavoritesList } from "~/app/traders/types"
import { useAccountStore } from "~/stores"
import { cn } from "~/utils"
import { formatAddress } from "~/utils/format"

type Props = {
  traderAddress: string
  size?: number
  tableContainerRef?: React.RefObject<HTMLDivElement>
}

const FavoritesButton = ({ traderAddress, size = 20, tableContainerRef }: Props) => {
  const [isOpen, setIsOpen] = useState(false)
  const [inputValue, setInputValue] = useState("")
  const [selectedLists, setSelectedLists] = useState<string[]>([])

  const { data: favoritesLists } = useGetFavoritesLists()

  const addFavoritesListMutation = useAddFavoritesListMutation()
  const { mutate: addUserToFavoritesListMutation } = useAddUserToFavoritesListMutation()
  const { mutate: deleteUserToFavoritesListMutation } = useDeleteUserToFavoritesListMutation()

  const wallet = useAccountStore((s) => s.wallet)

  const initialSelectedLists = useMemo(() => {
    return (
      favoritesLists
        ?.filter((list) => list.list_users.includes(traderAddress))
        .map((list) => list.id) || []
    )
  }, [traderAddress, favoritesLists])

  useMemo(() => {
    setSelectedLists(initialSelectedLists)
  }, [initialSelectedLists])

  const { isFavorite, listId } = useMemo(() => {
    if (!favoritesLists || favoritesLists.length === 0) {
      return {
        listId: "",
        isFavorite: false,
      }
    }

    return {
      listId: favoritesLists[0].id,
      isFavorite: favoritesLists.some(({ list_users }) =>
        list_users.some((address) => address === traderAddress)
      ),
    }
  }, [traderAddress, favoritesLists])

  const hasChanges = useMemo(() => {
    const selectedSet = new Set(selectedLists)
    const initialSet = new Set(initialSelectedLists)

    if (selectedSet.size !== initialSet.size) return true

    for (const id in selectedSet) {
      if (!initialSet.has(id)) return true
    }
    return false
  }, [selectedLists, initialSelectedLists])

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

    if (!favoritesLists || favoritesLists?.length === 0) {
      addFavoritesListMutation.mutate({
        name: "Starred Traders",
        favWalletAddress: traderAddress,
      })

      return
    }

    addUserToFavoritesListMutation({ walletAddress: traderAddress, listId })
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
    // e.stopPropagation()

    const selectedSet = new Set(selectedLists)
    const initialSet = new Set(initialSelectedLists)

    favoritesLists?.forEach((list) => {
      const isSelected = selectedSet.has(list.id)
      const wasInitiallySelected = initialSet.has(list.id)

      if (isSelected && !wasInitiallySelected) {
        addUserToFavoritesListMutation({ listId: list.id, walletAddress: traderAddress })
      } else if (!isSelected && wasInitiallySelected) {
        deleteUserToFavoritesListMutation({ listId: list.id, walletAddress: traderAddress })
      }
    })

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
    <>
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
            <p className="text-text-secondary">Add to Favorites</p>
            <div className="flex items-center justify-between rounded-lg bg-hover-secondary px-2 py-1">
              <p>{formatAddress(traderAddress)}</p>
              <Edit className="size-3" />
            </div>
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
                  : list.name.toLowerCase().includes(inputValue.toLowerCase())
              )
              .map((list) => (
                <button
                  key={list.id}
                  onClick={(e) => handleClick(e, list)}
                  className="flex items-center justify-between rounded p-2 hover:bg-hover-surface1"
                >
                  <p>{list.name}</p>

                  {selectedLists.includes(list.id) && (
                    <Check size={16} className="stroke-primary" />
                  )}
                </button>
              ))}
          </div>

          <div className="mt-1 flex justify-end gap-2 p-1">
            <Button variant="outline" size="sm" onClick={() => setIsOpen(false)}>
              Cancel
            </Button>

            <Button size="sm" onClick={handleSubmit} disabled={!hasChanges}>
              Save
            </Button>
          </div>
        </PopoverContent>
      </Popover>
    </>
  )
}

export default FavoritesButton
