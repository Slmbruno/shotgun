import type { DragEndEvent } from "@dnd-kit/core"
import { useCallback, useEffect, useRef, useState } from "react"

import type { WidgetId } from "@shotgun/zustand"
import { useWidgetStackingStore } from "@shotgun/zustand"

interface Position {
  x: number
  y: number
}

interface UseDraggablePositionOptions {
  panelWidth: number
  panelHeight: number
  localStorageKey: string
  widgetId?: WidgetId
  defaultX?: number
  defaultY?: number
}

export function useDraggablePosition({
  panelWidth,
  panelHeight,
  localStorageKey,
  widgetId,
  defaultX,
  defaultY,
}: UseDraggablePositionOptions) {
  const [isDragging, setIsDragging] = useState(false)

  const hasAppliedOffset = useRef(false)

  const openWidgets = useWidgetStackingStore((s) => s.openWidgets)
  const { registerWidget, bringToFront, unregisterWidget } = useWidgetStackingStore(
    (s) => s.actions
  )

  const widgetIndex = widgetId ? openWidgets.indexOf(widgetId) : -1

  const [position, setPosition] = useState<Position>(() => {
    if (typeof window !== "undefined") {
      const savedPosition = localStorage.getItem(localStorageKey)
      if (savedPosition) {
        try {
          const parsed = JSON.parse(savedPosition) as Position

          // Check if saved position is within bounds
          const maxX = window.innerWidth - panelWidth
          const maxY = window.innerHeight - panelHeight

          if (parsed.x >= 0 && parsed.x <= maxX && parsed.y >= 0 && parsed.y <= maxY) {
            return {
              x: parsed.x,
              y: parsed.y,
            }
          }
          // If position is out of bounds, fall back to default
        } catch {
          // If parsing fails, fall back to default
        }
      }
    }
    // Center
    return {
      x: defaultX ?? (window.innerWidth - panelWidth) / 2,
      y: defaultY ?? (window.innerHeight - panelHeight) / 2,
    }
  })

  const constrainPosition = useCallback(
    (x: number, y: number): Position => {
      const maxX = window.innerWidth - panelWidth
      const maxY = window.innerHeight - panelHeight

      return {
        x: Math.max(0, Math.min(x, maxX)),
        y: Math.max(0, Math.min(y, maxY)),
      }
    },
    [panelWidth, panelHeight]
  )

  useEffect(() => {
    if (!widgetId) return
    registerWidget(widgetId)

    return () => {
      unregisterWidget(widgetId)
    }
  }, [widgetId, registerWidget, unregisterWidget])

  useEffect(() => {
    if (typeof window === "undefined" || hasAppliedOffset.current) return

    const savedPosition = localStorage.getItem(localStorageKey)
    if (!savedPosition && widgetIndex >= 0) {
      const CORNER_MARGIN = 20

      let x: number
      let y: number

      let corner = widgetIndex % 4

      if (widgetId === "pnlTracker") {
        // Centered
        x = (window.innerWidth - panelWidth) / 2
        y = (window.innerHeight - panelHeight) / 2
        corner = corner - 1
      } else {
        switch (corner) {
          case 0: // top-left
            x = CORNER_MARGIN
            y = CORNER_MARGIN
            break
          case 1: // top-right
            x = window.innerWidth - panelWidth - CORNER_MARGIN
            y = CORNER_MARGIN
            break
          case 2: // bottom-left
            x = CORNER_MARGIN
            y = window.innerHeight - panelHeight - CORNER_MARGIN
            break
          case 3: // bottom-right
            x = window.innerWidth - panelWidth - CORNER_MARGIN
            y = window.innerHeight - panelHeight - CORNER_MARGIN
            break
          default:
            // Center
            x = (window.innerWidth - panelWidth) / 2
            y = (window.innerHeight - panelHeight) / 2
        }
      }

      const newPosition = constrainPosition(x, y)
      setPosition(newPosition)
      hasAppliedOffset.current = true
    }
  }, [widgetIndex, localStorageKey, panelWidth, panelHeight, constrainPosition, widgetId])

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { delta } = event

      setPosition((prev) => {
        const newX = prev.x + delta.x
        const newY = prev.y + delta.y
        const newPosition = constrainPosition(newX, newY)

        if (typeof window !== "undefined") {
          localStorage.setItem(localStorageKey, JSON.stringify(newPosition))
        }

        return newPosition
      })
      setIsDragging(false)
    },
    [constrainPosition, localStorageKey]
  )

  const handleDragStart = useCallback(() => {
    setIsDragging(true)
    if (widgetId) {
      bringToFront(widgetId)
    }
  }, [bringToFront, widgetId])

  // Handle window resize to keep panel within bounds
  useEffect(() => {
    const handleResize = () => {
      setPosition((prev) => {
        const newPosition = constrainPosition(prev.x, prev.y)

        if (typeof window !== "undefined") {
          localStorage.setItem(localStorageKey, JSON.stringify(newPosition))
        }

        return newPosition
      })
    }

    window.addEventListener("resize", handleResize)
    return () => window.removeEventListener("resize", handleResize)
  }, [constrainPosition, localStorageKey])

  const baseZIndex = 50
  const zIndex: number = !widgetId
    ? baseZIndex
    : widgetId === "pnlTracker"
      ? 100
      : widgetId === "walletTracker"
        ? 80
        : widgetIndex >= 0
          ? baseZIndex + widgetIndex
          : baseZIndex

  return {
    position,
    isDragging,
    handleDragEnd,
    handleDragStart,
    zIndex,
  }
}
