"useClient"

import React, { MouseEvent, useEffect, useMemo, useState } from "react"
import { Popover } from "@radix-ui/react-popover"
import { Star } from "lucide-react"
import { toast } from "sonner"

import {
  useAddToListMutation,
  useCreateFavoriteMutation,
  useDeleteFavoriteMutation,
  useGetAllFavoritesQuery,
  useGetAllListsQuery,
  useRemoveFromListMutation,
} from "@shotgun/hooks/favorites"

import { buttonVariants } from "~/components/ui/Button"
import { PopoverTrigger } from "~/components/ui/Popover"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { TraderType } from "@shotgun/types"
import { cn } from "@shotgun/utils"
import { useAccountStore } from "@shotgun/zustand"

import { apiBaseUrl } from "~/constants"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import FavoritesPopover from "./FavoritesPopover"

type Props = {
  traderAddress: string
  name?: string
  size?: number
  type: TraderType
  tableContainerRef?: React.RefObject<HTMLDivElement>
  variant?: "default" | "muted"
}

const FavoritesButton = ({ traderAddress, size = 20, tableContainerRef, type }: Props) => {
  const [isOpen, setIsOpen] = useState(false)
  const [selectedLists, setSelectedLists] = useState<Set<string>>(new Set())

  const isDesktop = useIsDesktop()

  const profile = useAccountStore((s) => s.profile)

  const { data: lists, isLoading: isLoadingLists } = useGetAllListsQuery(apiBaseUrl, { type })
  const { data: favorites, isLoading: isLoadingFavorites } = useGetAllFavoritesQuery(apiBaseUrl, {
    type,
  })

  const { mutate: createFavoriteMutation } = useCreateFavoriteMutation(apiBaseUrl, { type })
  const { mutate: deleteFavoriteMutation } = useDeleteFavoriteMutation(apiBaseUrl, { type })
  const { mutate: addUserToListMutation } = useAddToListMutation(apiBaseUrl, { type })
  const { mutate: deleteUserFromListMutation } = useRemoveFromListMutation(apiBaseUrl, { type })

  const favoriteTrader = useMemo(() => {
    if (!favorites || favorites.length === 0) return null

    return favorites.find(({ wallet }) => wallet === traderAddress) ?? null
  }, [favorites, traderAddress])

  const initiallySelectedLists = useMemo(() => {
    return new Set(
      lists
        ?.filter((list) => list.favorites.includes(favoriteTrader?._id ?? ""))
        .map((list) => list._id) ?? []
    )
  }, [lists, favoriteTrader?._id])

  useEffect(() => {
    setSelectedLists(initiallySelectedLists)
  }, [initiallySelectedLists])

  const handleFavoritesClick = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation()
    e.preventDefault()

    const addOrRemoveFavorite = () => {
      if (favoriteTrader) {
        deleteFavoriteMutation({ id: favoriteTrader._id })
      } else {
        createFavoriteMutation({ address: traderAddress })
      }
    }

    if (!profile) {
      toast.info("Login to proceed!")
      return
    }

    if (lists?.length === 0) {
      addOrRemoveFavorite()
      return
    }

    setIsOpen(!isOpen)
    return
  }

  const handleOpenChange = (open: boolean) => {
    if (!open && favoriteTrader) {
      lists?.forEach((list) => {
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

    setIsOpen(open)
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

  const renderTooltip = () => {
    if (isLoadingLists || isLoadingFavorites) return null

    if (!favoriteTrader) {
      return "Add to Favorites"
    }

    if (lists?.length === 0) {
      return "Remove from Favorites"
    }

    return "Manage Favorites"
  }

  return (
    <Popover open={isOpen} onOpenChange={handleOpenChange}>
      <Tooltip>
        <TooltipTrigger asChild>
          <PopoverTrigger
            disabled={isLoadingLists || isLoadingFavorites}
            className={cn(buttonVariants({ variant: "ghost", size: "icon" }), {
              "size-4! p-0!": !isDesktop,
            })}
            asChild
            onClick={(e) => handleFavoritesClick(e)}
          >
            <Star
              size={size}
              className={cn({
                ["stroke-input fill-background/[0.01] shrink-0"]: !favoriteTrader,
                ["fill-primary/20 stroke-primary shrink-0"]: favoriteTrader,
              })}
            />
          </PopoverTrigger>
        </TooltipTrigger>

        <TooltipContent>
          <p>{renderTooltip()}</p>
        </TooltipContent>
      </Tooltip>

      {isOpen && favoriteTrader && (
        <FavoritesPopover
          traderAddress={traderAddress}
          type={type}
          lists={lists ?? []}
          selectedLists={selectedLists}
          onListChange={handleListChange}
          favoriteTrader={favoriteTrader}
        />
      )}
    </Popover>
  )
}

export default FavoritesButton
