"use client"

import type { DraggableAttributes } from "@dnd-kit/core"
import type { SyntheticListenerMap } from "@dnd-kit/core/dist/hooks/utilities"
import React, { useState } from "react"
import { DndContext, useDraggable } from "@dnd-kit/core"
import { restrictToWindowEdges } from "@dnd-kit/modifiers"
import { GripHorizontal, PanelLeft, PanelRight, SquareSquare, X } from "lucide-react"
import { createPortal } from "react-dom"

import { TopMoversWebSocketProvider } from "../_hooks/useTopMoversWebSocket"
import { useDraggablePosition } from "~/hooks/useDraggablePosition"

import { Badge } from "../../../components/ui/Badge"
import { Tooltip, TooltipContent, TooltipTrigger } from "../../../components/ui/Tooltip"
import TopMover from "~/app/top-movers/_components/TopMover"
import { getTooltipText } from "~/app/top-movers/_components/TopMoversView"
import { Button } from "~/components/ui"

import { MarketCapTier } from "@shotgun/types/top-movers"
import { useSettingsStore } from "@shotgun/zustand"
import { TPageKey } from "@shotgun/zustand/useSettingsStore"

import { useIsDesktop } from "~/context/ScreenWidthProvider"

export const TopMoversWidget = () => {
  const showTopMovers = useSettingsStore((s) => s.topMovers)
  const setShowTopMovers = useSettingsStore((s) => s.actions.setShowTopMovers)

  const isDesktop = useIsDesktop()

  return showTopMovers && isDesktop ? (
    <TopMoversWidgetInner onClose={() => setShowTopMovers(false)} />
  ) : null
}

export const TopMoversWidgetInline = () => {
  const showTopMovers = useSettingsStore((s) => s.topMovers)
  const layoutMode = useSettingsStore((s) => s.topMoversLayoutMode)
  const setShowTopMovers = useSettingsStore((s) => s.actions.setShowTopMovers)

  if (!showTopMovers || layoutMode === "draggable") return null

  return <TopMoversWidgetInlineContent onClose={() => setShowTopMovers(false)} />
}

const Panel = ({
  dragHandleProps,
  onClose,
  isInline = false,
}: {
  dragHandleProps?: {
    listeners: SyntheticListenerMap | undefined
    attributes: DraggableAttributes
  }
  onClose: () => void
  isInline?: boolean
}) => {
  const [tab, setTab] = useState<MarketCapTier>(MarketCapTier.SMALL)

  const layoutMode = useSettingsStore((s) => s.topMoversLayoutMode)
  const setLayoutMode = useSettingsStore((s) => s.actions.setTopMoversLayoutMode)

  return (
    <TopMoversWebSocketProvider>
      <div className="relative flex w-full items-center justify-between gap-2 px-2 py-1.5">
        <div className="flex items-center gap-2">
          <Badge
            variant={tab === MarketCapTier.SMALL ? "primary" : "secondary"}
            onClick={() => setTab(MarketCapTier.SMALL)}
            className="cursor-pointer"
          >
            Small
          </Badge>
          <Badge
            variant={tab === MarketCapTier.MEDIUM ? "primary" : "secondary"}
            onClick={() => setTab(MarketCapTier.MEDIUM)}
            className="cursor-pointer"
          >
            Medium
          </Badge>
          <Badge
            variant={tab === MarketCapTier.LARGE ? "primary" : "secondary"}
            onClick={() => setTab(MarketCapTier.LARGE)}
            className="cursor-pointer"
          >
            Large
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
            {layoutMode !== "left" && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="icon" onClick={() => setLayoutMode("left")}>
                    <PanelLeft size={12} className="stroke-foreground-secondary" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Dock to the left</TooltipContent>
              </Tooltip>
            )}

            {layoutMode !== "right" && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="icon" onClick={() => setLayoutMode("right")}>
                    <PanelRight size={12} className="stroke-foreground-secondary" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Dock to the right</TooltipContent>
              </Tooltip>
            )}

            {layoutMode !== "draggable" && (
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

          <Button variant="ghost" size="icon" onClick={onClose}>
            <X size={16} className="stroke-foreground-secondary" />
          </Button>
        </div>
      </div>

      {tab === MarketCapTier.SMALL && (
        <TopMover
          title="Small Cap <$50k"
          titleTooltip={getTooltipText("below $50k")}
          pageKey={TPageKey.TOP_MOVER_SMALL}
          tier={MarketCapTier.SMALL}
        />
      )}

      {tab === MarketCapTier.MEDIUM && (
        <TopMover
          title="Medium Cap $50k-$500k"
          titleTooltip={getTooltipText("between $50k and $500k")}
          pageKey={TPageKey.TOP_MOVER_MEDIUM}
          tier={MarketCapTier.MEDIUM}
        />
      )}

      {tab === MarketCapTier.LARGE && (
        <TopMover
          title="Large Cap >$500k"
          titleTooltip={getTooltipText("above $500k")}
          pageKey={TPageKey.TOP_MOVER_LARGE}
          tier={MarketCapTier.LARGE}
        />
      )}
    </TopMoversWebSocketProvider>
  )
}

function DraggablePanel({ onClose }: { onClose: () => void }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: "top-movers-widget-panel",
  })

  return (
    <div
      ref={setNodeRef}
      style={
        transform ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` } : undefined
      }
      className={`bg-popover flex h-[800px] w-[550px] flex-col items-center justify-center rounded border select-none ${
        isDragging ? "opacity-80" : ""
      }`}
    >
      <Panel dragHandleProps={{ listeners, attributes }} onClose={onClose} isInline={false} />
    </div>
  )
}

export function TopMoversWidgetInlineContent({ onClose }: { onClose: () => void }) {
  return (
    <div className="bg-card flex h-full flex-col items-center justify-center">
      <Panel onClose={onClose} isInline={true} />
    </div>
  )
}

export default function TopMoversWidgetInner({ onClose }: { onClose: () => void }) {
  const layoutMode = useSettingsStore((s) => s.topMoversLayoutMode)

  const { position, isDragging, handleDragEnd, handleDragStart, zIndex } = useDraggablePosition({
    panelWidth: 550,
    panelHeight: 800,
    localStorageKey: "top-movers-widget-position",
    widgetId: "topMovers",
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
