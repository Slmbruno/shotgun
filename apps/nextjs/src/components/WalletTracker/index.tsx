"use client"

import type { DraggableAttributes } from "@dnd-kit/core"
import type { SyntheticListenerMap } from "@dnd-kit/core/dist/hooks/utilities"
import React, { useMemo, useState } from "react"
import { DndContext, useDraggable } from "@dnd-kit/core"
import { restrictToWindowEdges } from "@dnd-kit/modifiers"
import {
  Bell,
  Check,
  CircleUser,
  GripHorizontal,
  PanelLeft,
  PanelRight,
  Plus,
  Search,
  SquareSquare,
  X,
} from "lucide-react"
import { createPortal } from "react-dom"
import { toast } from "sonner"

import { useKolsDataQuery } from "@shotgun/hooks"
import {
  useGetAllFavoritesQuery,
  useGetAllListsQuery,
  useUpdateAllFavoritesFromListMutation,
  useUpdateAllFavoritesMutation,
} from "@shotgun/hooks/favorites"
import { useDraggablePosition } from "~/hooks/useDraggablePosition"

import AddFavoriteWalletDialog from "~/app/traders/favorites/_components/AddFavoriteWalletDialog"
import AddListDialog from "~/app/traders/favorites/_components/FavoritesMenu/AddListDialog"
import FavoritesListOptionsPopover from "~/app/traders/favorites/_components/FavoritesMenu/FavoritesListOptionsPopover"
import FavoriteTraderCell from "~/app/traders/favorites/_components/FavoriteTraderCell"
import FavoriteTraderOptions from "~/app/traders/favorites/_components/FavoriteTraderOptions"
import ImportFavoriteWalletsDialog from "~/app/traders/favorites/_components/ImportFavoriteWalletsDialog"
import LiveTradesTable from "~/app/traders/favorites/_components/LiveTradesTable"
import { Button, Input } from "~/components/ui"

import { TraderType } from "@shotgun/types"
import { FavoritesList } from "@shotgun/types/favorites"
import { cn } from "@shotgun/utils"
import { useSettingsStore } from "@shotgun/zustand"
import { TPageKey } from "@shotgun/zustand/useSettingsStore"

import { exportWallets } from "~/app/traders/favorites/utils"
import { apiBaseUrl } from "~/constants"
import { useIsDesktop } from "~/context/ScreenWidthProvider"
import { Badge } from "../ui/Badge"
import { Dialog, DialogTrigger } from "../ui/Dialog"
import { Popover, PopoverContent, PopoverTrigger } from "../ui/Popover"
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/Tooltip"
import WalletsDropdown from "../WalletsDropdown"
import CompactTradeBar from "./CompactTradeBar"

const type = TraderType.SPOT

export const WalletTrackerWidget = () => {
  const showWalletTracker = useSettingsStore((s) => s.walletTracker)
  const setShowWalletTracker = useSettingsStore((s) => s.actions.setShowWalletTracker)

  const isDesktop = useIsDesktop()

  return showWalletTracker && isDesktop ? (
    <WalletTracker onClose={() => setShowWalletTracker(false)} />
  ) : null
}

export const WalletTrackerInline = () => {
  const showWalletTracker = useSettingsStore((s) => s.walletTracker)
  const layoutMode = useSettingsStore((s) => s.walletTrackerLayoutMode)
  const setShowWalletTracker = useSettingsStore((s) => s.actions.setShowWalletTracker)

  if (!showWalletTracker || layoutMode === "draggable") return null

  return <WalletTrackerInlineContent onClose={() => setShowWalletTracker(false)} />
}

const MultiListSelect = ({
  lists,
  selectedLists,
  onSelectionChange,
}: {
  lists: FavoritesList[] | undefined
  selectedLists: Set<string>
  onSelectionChange: (selectedLists: Set<string>) => void
}) => {
  const [inputValue, setInputValue] = useState("")
  const [isOpen, setIsOpen] = useState(false)

  const filteredLists = useMemo(
    () =>
      lists?.filter((list) =>
        inputValue === "" ? true : list.name.toLowerCase().includes(inputValue.toLowerCase())
      ),
    [lists, inputValue]
  )

  const handleListChange = (listId: string) => {
    const next = new Set(selectedLists)
    if (next.has(listId)) {
      next.delete(listId)
    } else {
      next.add(listId)
    }
    onSelectionChange(next)
  }

  const displayText = useMemo(() => {
    if (selectedLists.size === 0) return "All Lists"
    if (selectedLists.size === 1) {
      const list = lists?.find((l) => l._id === Array.from(selectedLists)[0])
      return list?.name || "1 List"
    }
    return `${selectedLists.size} Lists`
  }, [selectedLists, lists])

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          className="text-foreground-secondary h-6! justify-between px-2! py-1! text-xs"
        >
          {displayText}
        </Button>
      </PopoverTrigger>

      <PopoverContent className="w-64 p-0" align="start">
        {lists && lists.length > 5 && (
          <div className="border-b p-2">
            <Input
              placeholder="Search for a list"
              prefix={<Search className="size-4" />}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
            />
          </div>
        )}

        <div className="custom-scrollbar flex max-h-60 flex-1 flex-col overflow-auto">
          <button
            className="hover:bg-accent-popover flex items-center justify-between rounded-sm px-3 py-2"
            onClick={() => onSelectionChange(new Set())}
          >
            <p>All Lists</p>
            {selectedLists.size === 0 && <Check className="stroke-primary size-4" />}
          </button>

          {filteredLists?.map((list) => (
            <button
              key={list._id}
              className="hover:bg-accent-popover flex items-center justify-between rounded-sm px-3 py-2"
              onClick={() => handleListChange(list._id)}
            >
              <p>
                {list.name}{" "}
                <span className="text-foreground-tertiary text-xs">
                  {list.favorites.length} Traders
                </span>
              </p>
              {selectedLists.has(list._id) && <Check className="stroke-primary size-4" />}
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  )
}

export const WalletTrackerPanel = ({
  dragHandleProps,
  onClose,
  isInline = false,
  isPage = false,
}: {
  dragHandleProps?: {
    listeners: SyntheticListenerMap | undefined
    attributes: DraggableAttributes
  }
  onClose: () => void
  isInline?: boolean
  isPage?: boolean
}) => {
  const [selectedList, setSelectedList] = useState<FavoritesList | null>(null)
  const [selectedLists, setSelectedLists] = useState<Set<string>>(new Set())
  const [inputValue, setInputValue] = useState("")
  const [open, setOpen] = useState(false)
  const [tab, setTab] = useState<"favorites" | "live">("favorites")

  const layoutMode = useSettingsStore((s) => s.walletTrackerLayoutMode)
  const setLayoutMode = useSettingsStore((s) => s.actions.setWalletTrackerLayoutMode)

  const { kols } = useKolsDataQuery(apiBaseUrl)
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
  }, [favorites, inputValue, selectedList, kols])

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
          <Badge
            variant={tab === "favorites" ? "primary" : "secondary"}
            onClick={() => setTab("favorites")}
            className="cursor-pointer"
          >
            Traders
          </Badge>
          <Badge
            variant={tab === "live" ? "primary" : "secondary"}
            onClick={() => setTab("live")}
            className="cursor-pointer"
          >
            Trades
          </Badge>
        </div>

        {!isInline && layoutMode === "draggable" && dragHandleProps && (
          <div
            className="size-full cursor-move"
            {...dragHandleProps.listeners}
            {...dragHandleProps.attributes}
          >
            <div className="absolute top-0 right-1/2 translate-x-1/2 -translate-y-1">
              <GripHorizontal size={16} className="stroke-foreground-tertiary" />
            </div>
          </div>
        )}

        <div className="flex items-center gap-0">
          <>
            {layoutMode !== "left" && !isPage && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="icon" onClick={() => setLayoutMode("left")}>
                    <PanelLeft size={12} className="stroke-foreground-secondary" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Dock to the left</TooltipContent>
              </Tooltip>
            )}

            {layoutMode !== "right" && !isPage && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="icon" onClick={() => setLayoutMode("right")}>
                    <PanelRight size={12} className="stroke-foreground-secondary" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Dock to the right</TooltipContent>
              </Tooltip>
            )}

            {layoutMode !== "draggable" && !isPage && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="icon" onClick={() => setLayoutMode("draggable")}>
                    <SquareSquare size={12} className="stroke-foreground-secondary" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Undock</TooltipContent>
              </Tooltip>
            )}
          </>

          {tab === "favorites" && (
            <>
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
            </>
          )}

          {!isPage && (
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X size={16} className="stroke-foreground-secondary" />
            </Button>
          )}
        </div>
      </div>

      {tab === "favorites" ? (
        <>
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

            {selectedList && (
              <FavoritesListOptionsPopover list={selectedList} index={0} type={type} />
            )}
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
              <div
                key={favorite._id}
                className="flex w-full items-center justify-between p-2 text-xs"
              >
                <FavoriteTraderCell favorite={favorite} />

                <div className="flex items-center gap-1">
                  <FavoriteTraderOptions favorite={favorite} />
                </div>
              </div>
            ))}
          </div>

          <div className="flex w-full items-center justify-between border-t p-2">
            <div className="flex items-center gap-2">
              <Dialog open={open} onOpenChange={setOpen}>
                <DialogTrigger asChild>
                  <Button variant="execution" size="sm">
                    Import
                  </Button>
                </DialogTrigger>
                <ImportFavoriteWalletsDialog onClose={() => setOpen(false)} />
              </Dialog>

              <Button
                variant="execution"
                size="sm"
                onClick={() => exportWallets(selectedList, favorites, kols)}
              >
                Export
              </Button>
            </div>

            <AddFavoriteWalletDialog />
          </div>
        </>
      ) : (
        <>
          <div className="flex w-full items-center justify-between border-y p-2">
            <MultiListSelect
              lists={lists.data}
              selectedLists={selectedLists}
              onSelectionChange={setSelectedLists}
            />

            <div className="flex items-center gap-2">
              <WalletsDropdown trading size="sm" />

              <CompactTradeBar amountPresetKey={TPageKey.WALLET_TRACKER} />
            </div>
          </div>

          <LiveTradesTable selectedLists={selectedLists} />
        </>
      )}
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
      <WalletTrackerPanel
        dragHandleProps={{ listeners, attributes }}
        onClose={onClose}
        isInline={false}
      />
    </div>
  )
}

function WalletTrackerInlineContent({ onClose }: { onClose: () => void }) {
  return (
    <div className="bg-card flex h-full flex-col items-center justify-center">
      <WalletTrackerPanel onClose={onClose} isInline={true} />
    </div>
  )
}

export default function WalletTracker({ onClose }: { onClose: () => void }) {
  const layoutMode = useSettingsStore((s) => s.walletTrackerLayoutMode)

  const { position, isDragging, handleDragEnd, handleDragStart, zIndex } = useDraggablePosition({
    panelWidth: 408,
    panelHeight: 500,
    localStorageKey: "wallet-tracker-position",
    widgetId: "walletTracker",
  })

  // Only show draggable panel when in draggable mode
  if (layoutMode !== "draggable") return null

  return (
    <DndContext
      modifiers={[restrictToWindowEdges]}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div
        className="fixed"
        style={{
          left: position.x,
          top: position.y,
          zIndex,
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
