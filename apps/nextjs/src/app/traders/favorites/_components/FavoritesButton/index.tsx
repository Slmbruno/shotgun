"useClient"

import React, { MouseEvent, useEffect, useMemo, useState } from "react"
import { Star } from "lucide-react"
import { toast } from "sonner"

import {
  useCreateFavoriteMutation,
  useDeleteFavoriteMutation,
  useGetAllFavoritesQuery,
  useGetAllListsQuery,
} from "@shotgun/hooks/favorites"
import { useScrollRef } from "~/hooks/useScrollRef"

import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "~/components/ui/Drawer"
import { Popover, PopoverContent, PopoverTrigger } from "~/components/ui/Popover"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { TraderType } from "@shotgun/types"
import { PerpsProtocolKeys, SpotProtocolKeys } from "@shotgun/types/protocols"
import { cn } from "@shotgun/utils"
import { useAccountStore } from "@shotgun/zustand"

import { apiBaseUrl } from "~/constants"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import FavoritesPopover from "./FavoritesPopover"

type Props = {
  traderAddress: string
  size?: number
  variant?: "default" | "muted"
  tableType: "perps" | "spot"
} & (
  | {
      type: TraderType.PERPS
      protocol: PerpsProtocolKeys
    }
  | {
      type: TraderType.SPOT
      protocol: SpotProtocolKeys
    }
)

const FavoritesButton = ({ traderAddress, size = 20, type, tableType, protocol }: Props) => {
  const [isOpen, setIsOpen] = useState(false)

  const isDesktop = useIsDesktop()

  const profile = useAccountStore((s) => s.profile)

  const allListsQuery = useGetAllListsQuery(apiBaseUrl, { type })
  const allFavoritesQuery = useGetAllFavoritesQuery(apiBaseUrl, {
    type,
  })
  const { mutate: createFavoriteMutation } = useCreateFavoriteMutation(apiBaseUrl, {
    type,
    protocol,
  } as
    | { type: TraderType.PERPS; protocol: PerpsProtocolKeys }
    | { type: TraderType.SPOT; protocol: SpotProtocolKeys })

  const { mutate: deleteFavoriteMutation } = useDeleteFavoriteMutation(apiBaseUrl, { type })

  const favoriteTrader = useMemo(() => {
    const favoritesData = allFavoritesQuery.data

    if (!favoritesData || favoritesData.length === 0) return null

    return favoritesData.find(({ wallet }) => wallet === traderAddress) ?? null
  }, [allFavoritesQuery.data, traderAddress])

  const scrollRef = useScrollRef(tableType)

  //todo: add tnis to the useScrollRef hook
  useEffect(() => {
    const scrollableDiv = scrollRef?.current

    if (!scrollableDiv) return

    const handleScroll = () => {
      setIsOpen(false)
    }

    scrollableDiv.addEventListener("scroll", handleScroll)
    return () => scrollableDiv.removeEventListener("scroll", handleScroll)
  }, [scrollRef])

  const handleFavoritesClick = (e: MouseEvent<HTMLButtonElement>) => {
    e.preventDefault()
    e.stopPropagation()

    if (!profile) {
      toast.info("Login to proceed!")
      return
    }

    const userHasLists = allListsQuery.data?.length && allListsQuery.data.length > 0

    if (!favoriteTrader) {
      createFavoriteMutation({ address: traderAddress, protocol })
    }

    if (!userHasLists) {
      if (favoriteTrader) deleteFavoriteMutation({ id: favoriteTrader._id })

      return
    }

    setIsOpen(!isOpen)
    return
  }

  const renderTooltip = () => {
    if (allListsQuery.isLoading || allFavoritesQuery.isLoading) return null
    if (!favoriteTrader) return "Add to Favorites"
    if (allListsQuery.data?.length === 0) return "Remove from Favorites"

    return "Manage Favorites"
  }

  if (isDesktop)
    return (
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <Tooltip>
          <TooltipTrigger asChild>
            <PopoverTrigger
              disabled={allListsQuery.isLoading || allFavoritesQuery.isLoading}
              className={cn("grid place-items-center")}
              onClick={(e) => handleFavoritesClick(e)}
            >
              <Star
                size={size}
                className={cn("shrink-0", {
                  ["stroke-foreground-tertiary fill-background/10 hover:stroke-primary-yellow"]:
                    !favoriteTrader,
                  ["fill-primary-yellow hover:fill-primary-yellow/20 stroke-primary-yellow"]:
                    favoriteTrader,
                })}
              />
            </PopoverTrigger>
          </TooltipTrigger>

          <TooltipContent>
            <p>{renderTooltip()}</p>
          </TooltipContent>
        </Tooltip>

        {isOpen && (
          <PopoverContent align="start" className="h-80" onClick={(e) => e.stopPropagation()}>
            <FavoritesPopover
              traderAddress={traderAddress}
              type={type}
              lists={allListsQuery.data ?? []}
              favoriteTrader={favoriteTrader}
              onClose={() => setIsOpen(false)}
            />
          </PopoverContent>
        )}
      </Popover>
    )

  return (
    <Drawer open={isOpen} onOpenChange={setIsOpen}>
      <DrawerTrigger
        className="grid size-4 place-content-center"
        disabled={allListsQuery.isLoading || allFavoritesQuery.isLoading}
        onClick={(e) => handleFavoritesClick(e)}
      >
        <Star
          size={size}
          className={cn("shrink-0", {
            ["stroke-foreground-tertiary fill-background/10 hover:stroke-primary-yellow"]:
              !favoriteTrader,
            ["fill-primary-yellow hover:fill-primary-yellow/20 stroke-primary-yellow"]:
              favoriteTrader,
          })}
        />
      </DrawerTrigger>

      <DrawerContent className="h-[75dvh]" onClick={(e) => e.stopPropagation()}>
        <DrawerHeader>
          <Star size={16} className="stroke-foreground-tertiary" />
          <DrawerTitle>Favorites</DrawerTitle>
        </DrawerHeader>

        <FavoritesPopover
          traderAddress={traderAddress}
          type={type}
          lists={allListsQuery.data ?? []}
          favoriteTrader={favoriteTrader}
          onClose={() => setIsOpen(false)}
        />
      </DrawerContent>
    </Drawer>
  )
}

export default FavoritesButton
