"use client"

import type { DraggableAttributes } from "@dnd-kit/core"
import type { SyntheticListenerMap } from "@dnd-kit/core/dist/hooks/utilities"
import React, { useState } from "react"
import { DndContext, useDraggable } from "@dnd-kit/core"
import { restrictToWindowEdges } from "@dnd-kit/modifiers"
import { GripHorizontal, PanelLeft, PanelRight, SquareSquare, X } from "lucide-react"
import { createPortal } from "react-dom"

import { useDraggablePosition } from "~/hooks/useDraggablePosition"

import { Badge } from "../../../components/ui/Badge"
import { Tooltip, TooltipContent, TooltipTrigger } from "../../../components/ui/Tooltip"
import Trench from "~/app/trenches/_components/Trench"
import { Button } from "~/components/ui"

import { CurveStatus } from "@shotgun/types/trending"
import { useSettingsStore } from "@shotgun/zustand"
import { TPageKey } from "@shotgun/zustand/useSettingsStore"

import { useIsDesktop } from "~/context/ScreenWidthProvider"
import { TrenchesWebSocketClientProvider } from "../useTrenchesWebSocket"

export const TrenchesWidget = () => {
  const showTrenches = useSettingsStore((s) => s.trenches)
  const setShowTrenches = useSettingsStore((s) => s.actions.setShowTrenches)

  const isDesktop = useIsDesktop()

  return showTrenches && isDesktop ? (
    <TrenchesWidgetInner onClose={() => setShowTrenches(false)} />
  ) : null
}

export const TrenchesWidgetInline = () => {
  const showTrenches = useSettingsStore((s) => s.trenches)
  const layoutMode = useSettingsStore((s) => s.trenchesLayoutMode)
  const setShowTrenches = useSettingsStore((s) => s.actions.setShowTrenches)

  if (!showTrenches || layoutMode === "draggable") return null

  return <TrenchesWidgetInlineContent onClose={() => setShowTrenches(false)} />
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
  const [tab, setTab] = useState<CurveStatus>(CurveStatus.LATEST)

  const layoutMode = useSettingsStore((s) => s.trenchesLayoutMode)
  const setLayoutMode = useSettingsStore((s) => s.actions.setTrenchesLayoutMode)

  return (
    <TrenchesWebSocketClientProvider>
      <div className="relative flex w-full items-center justify-between gap-2 px-2 py-1.5">
        <div className="flex items-center gap-2">
          <Badge
            variant={tab === CurveStatus.LATEST ? "primary" : "secondary"}
            onClick={() => setTab(CurveStatus.LATEST)}
            className="cursor-pointer"
          >
            Latest
          </Badge>
          <Badge
            variant={tab === CurveStatus.GRADUATING ? "primary" : "secondary"}
            onClick={() => setTab(CurveStatus.GRADUATING)}
            className="cursor-pointer"
          >
            Graduating
          </Badge>
          <Badge
            variant={tab === CurveStatus.GRADUATED ? "primary" : "secondary"}
            onClick={() => setTab(CurveStatus.GRADUATED)}
            className="cursor-pointer"
          >
            Graduated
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

      {tab === CurveStatus.GRADUATED && (
        <Trench
          title="Graduated"
          pageKey={TPageKey.TRENCHES_GRADUATED}
          trenchType={CurveStatus.GRADUATED}
        />
      )}

      {tab === CurveStatus.GRADUATING && (
        <Trench
          title="Graduating"
          pageKey={TPageKey.TRENCHES_GRADUATING}
          trenchType={CurveStatus.GRADUATING}
        />
      )}

      {tab === CurveStatus.LATEST && (
        <Trench title="Latest" pageKey={TPageKey.TRENCHES_NEW} trenchType={CurveStatus.LATEST} />
      )}
    </TrenchesWebSocketClientProvider>
  )
}

function DraggablePanel({ onClose }: { onClose: () => void }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: "trenches-widget-panel",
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

export function TrenchesWidgetInlineContent({ onClose }: { onClose: () => void }) {
  return (
    <div className="bg-card flex h-full flex-col items-center justify-center">
      <Panel onClose={onClose} isInline={true} />
    </div>
  )
}

export default function TrenchesWidgetInner({ onClose }: { onClose: () => void }) {
  const layoutMode = useSettingsStore((s) => s.trenchesLayoutMode)

  const { position, isDragging, handleDragEnd, handleDragStart, zIndex } = useDraggablePosition({
    panelWidth: 550,
    panelHeight: 800,
    localStorageKey: "trenches-widget-position",
    widgetId: "trenches",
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
