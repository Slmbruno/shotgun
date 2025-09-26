import type { DragEndEvent } from "@dnd-kit/core"
import { useCallback, useEffect, useState } from "react"

interface Position {
  x: number
  y: number
}

interface UseDraggablePositionOptions {
  panelWidth: number
  panelHeight: number
  localStorageKey: string
  defaultX?: number
  defaultY?: number
}

export function useDraggablePosition({
  panelWidth,
  panelHeight,
  localStorageKey,
  defaultX,
  defaultY,
}: UseDraggablePositionOptions) {
  const [isDragging, setIsDragging] = useState(false)
  const [position, setPosition] = useState<Position>(() => {
    // Try to load saved position from localStorage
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
    // Default to center or provided defaults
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

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { delta } = event

      setPosition((prev) => {
        const newX = prev.x + delta.x
        const newY = prev.y + delta.y
        const newPosition = constrainPosition(newX, newY)

        // Save position to localStorage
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
  }, [])

  // Handle window resize to keep panel within bounds
  useEffect(() => {
    const handleResize = () => {
      setPosition((prev) => {
        const newPosition = constrainPosition(prev.x, prev.y)

        // Save position to localStorage if it changed
        if (typeof window !== "undefined") {
          localStorage.setItem(localStorageKey, JSON.stringify(newPosition))
        }

        return newPosition
      })
    }

    window.addEventListener("resize", handleResize)
    return () => window.removeEventListener("resize", handleResize)
  }, [constrainPosition, localStorageKey])

  return {
    position,
    isDragging,
    handleDragEnd,
    handleDragStart,
  }
}
