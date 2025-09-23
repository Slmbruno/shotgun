"use client"

import type { DraggableAttributes } from "@dnd-kit/core"
import type { SyntheticListenerMap } from "@dnd-kit/core/dist/hooks/utilities"
import React, { useCallback, useEffect, useMemo, useState } from "react"
import { DndContext, DragEndEvent, useDraggable } from "@dnd-kit/core"
import { restrictToWindowEdges } from "@dnd-kit/modifiers"
import { Bell, CircleUser, GripHorizontal, Plus, X } from "lucide-react"
import { createPortal } from "react-dom"
import { toast } from "sonner"

import {
  useGetAllFavoritesQuery,
  useGetAllListsQuery,
  useUpdateAllFavoritesFromListMutation,
  useUpdateAllFavoritesMutation,
} from "@shotgun/hooks/favorites"

import AddFavoriteWalletDialog from "~/app/traders/favorites/_components/AddFavoriteWalletDialog"
import AddListDialog from "~/app/traders/favorites/_components/FavoritesMenu/AddListDialog"
import FavoritesListOptionsPopover from "~/app/traders/favorites/_components/FavoritesMenu/FavoritesListOptionsPopover"
import FavoriteTraderCell from "~/app/traders/favorites/_components/FavoriteTraderCell"
import FavoriteTraderOptions from "~/app/traders/favorites/_components/FavoriteTraderOptions"
import { Button, Input } from "~/components/ui"

import { kols } from "@shotgun/constants/kolsData"
import { TraderType } from "@shotgun/types"
import { FavoritesList } from "@shotgun/types/favorites"
import { cn } from "@shotgun/utils"
import { useSettingsStore } from "@shotgun/zustand"

import { apiBaseUrl } from "~/constants"
import { Badge } from "../ui/Badge"
import { DialogTrigger } from "../ui/Dialog"
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/Tooltip"

export const WalletTrackerWidget = () => {
  const showWalletTracker = useSettingsStore((s) => s.walletTracker)
  const setShowWalletTracker = useSettingsStore((s) => s.actions.setShowWalletTracker)

  return showWalletTracker ? <WalletTracker onClose={() => setShowWalletTracker(false)} /> : null
}
const type = TraderType.SPOT
const Panel = ({
  dragHandleProps,
  onClose,
}: {
  dragHandleProps: {
    listeners: SyntheticListenerMap | undefined
    attributes: DraggableAttributes
  }
  onClose: () => void
}) => {
  const [selectedList, setSelectedList] = useState<FavoritesList | null>(null)
  const [inputValue, setInputValue] = useState("")

  const lists = useGetAllListsQuery(apiBaseUrl, { type })
  const { data: favorites } = useGetAllFavoritesQuery(apiBaseUrl, { type })
  const { mutate: updateAllFavoritesMutation } = useUpdateAllFavoritesMutation(apiBaseUrl, { type })
  const { mutate: updateAllFavoritesFromListMutation } = useUpdateAllFavoritesFromListMutation(
    apiBaseUrl,
    { type }
  )

  const filteredFavorites = useMemo(() => {
    return favorites
      ?.filter((favorite) => (selectedList ? selectedList.favorites.includes(favorite._id) : true))
      .filter((favorite) => {
        const kol = kols[favorite.wallet]

        const addressMatches = favorite.wallet.includes(inputValue)

        if (kol) {
          return kol.name.toLowerCase().includes(inputValue.toLowerCase()) || addressMatches
        }

        return favorite.name?.toLowerCase().includes(inputValue.toLowerCase()) || addressMatches
      })
  }, [favorites, inputValue, selectedList])

  const togleAll = (field: "notifications" | "bubbles", value: boolean) => {
    if (selectedList) {
      updateAllFavoritesFromListMutation(
        {
          listId: selectedList._id,
          extra: {
            [field]: { active: value },
          },
        },
        {
          onSuccess: () => {
            toast.success(`All ${selectedList.name} ${field} ${value ? "enabled" : "disabled"}`)
          },
          onError: () => {
            toast.error(`Error updating all ${selectedList.name} ${field}`)
          },
        }
      )

      return
    }

    updateAllFavoritesMutation(
      {
        extra: {
          [field]: { active: value },
        },
      },
      {
        onSuccess: () => {
          toast.success(`All ${field} ${value ? "enabled" : "disabled"}`)
        },
        onError: () => {
          toast.error(`Error updating all ${field}`)
        },
      }
    )
  }

  const { isAllNotificationsActive, isAllBubblesActive } = useMemo(() => {
    return {
      isAllNotificationsActive: filteredFavorites?.every(
        (favorite) => favorite.extra.notifications.active
      ),
      isAllBubblesActive: filteredFavorites?.every((favorite) => favorite.extra.bubbles.active),
    }
  }, [filteredFavorites])

  return (
    <>
      <div className="relative flex w-full items-center justify-between gap-2 px-2 py-1.5">
        <div className="flex items-center gap-2">
          <Badge variant="primary">Tracked</Badge>
        </div>

        <div
          {...dragHandleProps.listeners}
          {...dragHandleProps.attributes}
          className="hover:bg-border-secondary/20 absolute top-0 right-1/2 translate-x-1/2 -translate-y-1 cursor-move rounded p-1"
        >
          <GripHorizontal size={16} className="stroke-foreground-tertiary" />
        </div>

        <div className="flex items-center gap-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => togleAll("notifications", !isAllNotificationsActive)}
              >
                <Bell
                  size={12}
                  className={cn("stroke-foreground-secondary", {
                    "stroke-primary": isAllNotificationsActive,
                  })}
                />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              {isAllNotificationsActive
                ? `Disable All ${selectedList ? `${selectedList.name} ` : ""}Notifications`
                : `Enable All ${selectedList ? `${selectedList.name} ` : ""}Notifications`}
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => togleAll("bubbles", !isAllBubblesActive)}
              >
                <CircleUser
                  size={12}
                  className={cn("stroke-foreground-secondary", {
                    "stroke-primary": isAllBubblesActive,
                  })}
                />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              {isAllBubblesActive
                ? `Hide All ${selectedList ? `${selectedList.name} ` : ""}Bubbles`
                : `Show All ${selectedList ? `${selectedList.name} ` : ""}Bubbles`}
            </TooltipContent>
          </Tooltip>

          <Button variant="ghost" size="icon" onClick={onClose}>
            <X size={16} className="stroke-foreground-secondary" />
          </Button>
        </div>
      </div>

      <div className="flex w-full items-center justify-between gap-2 border-t p-2">
        <div className="scrollbar-hide flex gap-2 overflow-auto">
          <Button
            size="sm"
            variant="outline"
            onClick={() => setSelectedList(null)}
            className={cn(selectedList === null && "text-foreground border-foreground")}
          >
            All
          </Button>

          {lists.data?.map((list) => (
            <Button
              key={list._id}
              size="sm"
              variant="outline"
              onClick={() => setSelectedList(list)}
              className={cn(selectedList === list && "text-foreground border-foreground")}
            >
              {list.name}
            </Button>
          ))}
        </div>

        <AddListDialog type={type}>
          <DialogTrigger asChild>
            <Button variant="outline" size="icon" className="size-6! shrink-0 p-0!">
              <Plus size={12} className="stroke-primary" />
            </Button>
          </DialogTrigger>
        </AddListDialog>
      </div>

      <div className="flex w-full items-center justify-between gap-2 border-y p-2">
        <Input
          className="w-full"
          placeholder="Search for name or wallet address"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
        />

        {selectedList && <FavoritesListOptionsPopover list={selectedList} index={0} type={type} />}
      </div>

      <div className="flex min-h-0 w-full flex-1 flex-col overflow-y-auto px-2 py-1.5">
        {filteredFavorites?.length === 0 && (
          <div className="flex size-full flex-col items-center justify-center gap-2">
            <p className="text-base font-semibold">No traders found</p>
            {!selectedList && (
              <p className="text-foreground-tertiary">You are not tracking any traders</p>
            )}
          </div>
        )}

        {filteredFavorites?.map((favorite) => (
          <div key={favorite._id} className="flex w-full items-center justify-between p-2 text-xs">
            <FavoriteTraderCell favorite={favorite} />

            <div className="flex items-center gap-1">
              <FavoriteTraderOptions favorite={favorite} />
            </div>
          </div>
        ))}
      </div>

      <div className="flex w-full items-center justify-between border-t p-2">
        <div className="flex items-center gap-2"></div>

        <AddFavoriteWalletDialog />
      </div>
    </>
  )
}

function DraggablePanel({ onClose }: { onClose: () => void }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: "wallet-tracker-panel",
  })

  return (
    <div
      ref={setNodeRef}
      style={
        transform ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` } : undefined
      }
      className={`bg-popover flex h-[500px] w-[408px] flex-col items-center justify-center rounded border select-none ${
        isDragging ? "opacity-80" : ""
      }`}
    >
      <Panel dragHandleProps={{ listeners, attributes }} onClose={onClose} />
    </div>
  )
}

export default function WalletTracker({ onClose }: { onClose: () => void }) {
  const [isDragging, setIsDragging] = useState(false)
  const [position, setPosition] = useState(() => ({
    x: (window.innerWidth - 408) / 2,
    y: (window.innerHeight - 408) / 2,
  }))

  const PANEL_WIDTH = 408
  const PANEL_HEIGHT = 500 // Approximate panel height

  const constrainPosition = useCallback((x: number, y: number) => {
    const maxX = window.innerWidth - PANEL_WIDTH
    const maxY = window.innerHeight - PANEL_HEIGHT

    return {
      x: Math.max(0, Math.min(x, maxX)),
      y: Math.max(0, Math.min(y, maxY)),
    }
  }, [])

  const handleDragEnd = (event: DragEndEvent) => {
    const { delta } = event

    setPosition((prev) => {
      const newX = prev.x + delta.x
      const newY = prev.y + delta.y
      return constrainPosition(newX, newY)
    })
    setIsDragging(false)
  }

  // Handle window resize to keep panel within bounds
  useEffect(() => {
    const handleResize = () => {
      setPosition((prev) => constrainPosition(prev.x, prev.y))
    }

    window.addEventListener("resize", handleResize)
    return () => window.removeEventListener("resize", handleResize)
  }, [constrainPosition])

  return (
    <DndContext
      modifiers={[restrictToWindowEdges]}
      onDragStart={() => setIsDragging(true)}
      onDragEnd={handleDragEnd}
    >
      <div
        className="fixed z-50"
        style={{
          left: position.x,
          top: position.y,
        }}
      >
        <DraggablePanel onClose={onClose} />
      </div>

      {isDragging &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] cursor-move bg-transparent"
            style={{
              pointerEvents: "auto",
              userSelect: "none",
              touchAction: "none",
            }}
          />,
          document.body
        )}
    </DndContext>
  )
}
