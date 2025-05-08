"useClient"

import React, { MouseEvent, useEffect, useMemo, useState } from "react"
import { Popover } from "@radix-ui/react-popover"
import { Star } from "lucide-react"
import { toast } from "sonner"

import {
  useCreateFavoriteMutation,
  useDeleteFavoriteMutation,
  useGetAllFavoritesQuery,
  useGetAllListsQuery,
} from "@shotgun/hooks/favorites"
import { useScrollRef } from "~/hooks/useScrollRef"

import { PopoverTrigger } from "~/components/ui/Popover"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { TraderType } from "@shotgun/types"
import { cn } from "@shotgun/utils"
import { useAccountStore } from "@shotgun/zustand"

import { apiBaseUrl } from "~/constants"
import FavoritesPopover from "./FavoritesPopover"

type Props = {
  traderAddress: string
  name?: string
  size?: number
  type: TraderType
  variant?: "default" | "muted"
  tableType: "perps" | "spot"
}

const FavoritesButton = ({ traderAddress, size = 20, type, tableType }: Props) => {
  const [isOpen, setIsOpen] = useState(false)

  const profile = useAccountStore((s) => s.profile)

  const { data: lists, isLoading: isLoadingLists } = useGetAllListsQuery(apiBaseUrl, { type })
  const { data: favorites, isLoading: isLoadingFavorites } = useGetAllFavoritesQuery(apiBaseUrl, {
    type,
  })

  const { mutate: createFavoriteMutation } = useCreateFavoriteMutation(apiBaseUrl, { type })
  const { mutate: deleteFavoriteMutation } = useDeleteFavoriteMutation(apiBaseUrl, { type })

  const favoriteTrader = useMemo(() => {
    if (!favorites || favorites.length === 0) return null

    return favorites.find(({ wallet }) => wallet === traderAddress) ?? null
  }, [favorites, traderAddress])

  const handleFavoritesClick = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation()
    e.preventDefault()

    if (!profile) {
      toast.info("Login to proceed!")
      return
    }

    if (lists?.length === 0) {
      if (favoriteTrader) {
        deleteFavoriteMutation({ id: favoriteTrader._id })
      } else {
        createFavoriteMutation({ address: traderAddress })
      }

      return
    }

    if (!favoriteTrader) {
      createFavoriteMutation({ address: traderAddress })
    }

    setIsOpen(!isOpen)
    return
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

  const scrollRef = useScrollRef(tableType)

  useEffect(() => {
    const scrollableDiv = scrollRef?.current

    if (!scrollableDiv) return

    const handleScroll = () => {
      setIsOpen(false)
    }

    scrollableDiv.addEventListener("scroll", handleScroll)
    return () => scrollableDiv.removeEventListener("scroll", handleScroll)
  }, [scrollRef])

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <Tooltip>
        <TooltipTrigger asChild>
          <PopoverTrigger
            disabled={isLoadingLists || isLoadingFavorites}
            className={cn("grid size-9 place-items-center")}
            onClick={(e) => handleFavoritesClick(e)}
          >
            <Star
              size={size}
              className={cn("shrink-0", {
                ["stroke-input fill-background/10 hover:fill-accent"]: !favoriteTrader,
                ["fill-primary/10 hover:fill-primary/20 stroke-primary"]: favoriteTrader,
              })}
            />
          </PopoverTrigger>
        </TooltipTrigger>

        <TooltipContent>
          <p>{renderTooltip()}</p>
        </TooltipContent>
      </Tooltip>

      {isOpen && (
        <FavoritesPopover
          traderAddress={traderAddress}
          type={type}
          lists={lists ?? []}
          favoriteTrader={favoriteTrader}
          onClose={() => setIsOpen(false)}
        />
      )}
    </Popover>
  )
}

export default FavoritesButton
