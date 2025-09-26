import React, { useMemo } from "react"
import { Bell, CircleUser, RadioTower, Trash } from "lucide-react"
import { toast } from "sonner"

import { useUpdateFavoriteMutation } from "@shotgun/hooks/favorites"

import Button, { buttonVariants } from "~/components/ui/Button"
import { Popover, PopoverContent, PopoverTrigger } from "~/components/ui/Popover"
import { Tooltip, TooltipContent, TooltipTrigger } from "~/components/ui/Tooltip"

import { Favorite } from "@shotgun/types/favorites"
import { cn } from "@shotgun/utils"

import { apiBaseUrl } from "~/constants"
import DeleteFavoritePopover from "./DeleteFavoritePopover"

type Props = {
  favorite: Favorite
}

const FavoriteTraderOptions = ({ favorite }: Props) => {
  const { mutate: updateFavorite } = useUpdateFavoriteMutation(apiBaseUrl, {
    type: favorite.type,
  })

  const { isNotificationsActive, isBubblesActive } = useMemo(() => {
    return {
      isNotificationsActive: favorite.extra.notifications.active,
      isBubblesActive: favorite.extra.bubbles.active,
    }
  }, [favorite.extra])

  const handleToggleNotifications = () => {
    updateFavorite(
      {
        id: favorite._id,
        extra: {
          ...favorite.extra,
          ["notifications"]: { active: !favorite.extra.notifications.active },
        },
      },
      {
        onSuccess: () => {
          toast.success("Notifications updated")
        },
      }
    )
  }

  const handleToggleBubbles = () => {
    updateFavorite(
      {
        id: favorite._id,
        extra: { ...favorite.extra, ["bubbles"]: { active: !favorite.extra.bubbles.active } },
      },
      {
        onSuccess: () => {
          toast.success("Bubbles updated")
        },
      }
    )
  }

  const handleToggleFeed = () => {
    updateFavorite(
      {
        id: favorite._id,
        extra: { ...favorite.extra, ["feed"]: { active: !favorite.extra.feed.active } },
      },
      {
        onSuccess: () => {
          toast.success("Feed updated")
        },
      }
    )
  }

  return (
    <>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="group size-6! p-0"
            onClick={handleToggleNotifications}
          >
            <Bell
              size={12}
              className={cn(
                isNotificationsActive ? "stroke-primary" : "stroke-foreground-tertiary"
              )}
            />
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          {isNotificationsActive ? "Disable notifications" : "Enable notifications"}
        </TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="group size-6! p-0"
            onClick={handleToggleBubbles}
          >
            <CircleUser
              size={12}
              className={cn(isBubblesActive ? "stroke-primary" : "stroke-foreground-tertiary")}
            />
          </Button>
        </TooltipTrigger>
        <TooltipContent>{isBubblesActive ? "Hide bubbles" : "Show bubbles"}</TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="group size-6! p-0"
            onClick={handleToggleFeed}
          >
            <RadioTower
              size={12}
              className={cn(
                favorite.extra.feed.active ? "stroke-primary" : "stroke-foreground-tertiary"
              )}
            />
          </Button>
        </TooltipTrigger>
        <TooltipContent>{favorite.extra.feed.active ? "Hide feed" : "Show feed"}</TooltipContent>
      </Tooltip>

      <Tooltip>
        <Popover>
          <TooltipTrigger asChild>
            <PopoverTrigger
              className={cn(
                "group size-6! p-0!",
                buttonVariants({ variant: "ghost", size: "icon" })
              )}
            >
              <Trash
                size={12}
                className="stroke-foreground-tertiary group-hover:stroke-destructive size-3"
              />
            </PopoverTrigger>
          </TooltipTrigger>

          <PopoverContent align="end">
            <DeleteFavoritePopover
              traderAddress={favorite.wallet}
              type={favorite.type}
              favoriteTrader={favorite}
              onClose={() => {}}
            />
          </PopoverContent>
        </Popover>
        <TooltipContent>Remove wallet</TooltipContent>
      </Tooltip>
    </>
  )
}

export default FavoriteTraderOptions
