import React, { useCallback, useRef, useState } from "react"
import { Ellipsis } from "lucide-react"
import useLocalStorageState from "use-local-storage-state"

import { cn } from "@shotgun/utils"

type Props = {
  children: React.ReactNode
  className?: string
  initialWidth?: number
  minWidth?: number
  maxWidth?: number
  handlePosition?: "left" | "right"
  // this is not very flexible in case we don't want to persist the width across sessions
  // but it's a good enough solution for now. extend this if we need more flexibility
  persistKey: string
}

export default function ResizableVertical({
  children,
  className,
  initialWidth = 300,
  minWidth = 50,
  maxWidth = 800,
  handlePosition = "right",
  persistKey,
}: Props) {
  const [width, setWidth] = useLocalStorageState(`resizeable-div-${persistKey}`, {
    defaultValue: initialWidth,
  })

  const [isResizing, setIsResizing] = useState(false)

  const containerRef = useRef<HTMLDivElement>(null)

  const handleMouseDown = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    setIsResizing(true)
    e.preventDefault()
  }, [])

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!isResizing || !containerRef.current) return

      const container = containerRef.current
      const containerRect = container.getBoundingClientRect()

      let newWidth: number
      if (handlePosition === "right") {
        // Handle on right side - resize from left edge
        const mouseX = e.clientX - containerRect.left
        newWidth = Math.min(Math.max(mouseX, minWidth), maxWidth)
      } else {
        // Handle on left side - resize to the right (grow/shrink from left edge)
        // For left handle, we need to calculate from the right edge of the container
        const mouseX = containerRect.right - e.clientX
        newWidth = Math.min(Math.max(mouseX, minWidth), maxWidth)
      }

      setWidth(newWidth)
    },
    [isResizing, maxWidth, minWidth, setWidth, handlePosition]
  )

  const handleMouseUp = useCallback(() => {
    setIsResizing(false)
  }, [])

  // Add event listeners to document for smooth dragging
  React.useEffect(() => {
    if (isResizing) {
      document.body.style.cursor = "col-resize"
      document.body.style.userSelect = "none"
      document.addEventListener("mousemove", handleMouseMove)
      document.addEventListener("mouseup", handleMouseUp)
      return () => {
        document.body.style.cursor = ""
        document.body.style.userSelect = ""
        document.removeEventListener("mousemove", handleMouseMove)
        document.removeEventListener("mouseup", handleMouseUp)
      }
    }
  }, [isResizing, handleMouseMove, handleMouseUp])

  return (
    <>
      {isResizing && <div className="absolute inset-0 z-[9999]"></div>}

      <div
        ref={containerRef}
        className={cn("relative overflow-hidden", className)}
        style={{ width: `${width}px` }}
      >
        {/* This is a workaround to weird behavior from having the tradingview chart inside a resizable div */}
        {children}

        {/* Resizable Handle */}
        <div
          className={cn(
            "hover:bg-border/80 group absolute top-0 bottom-0 w-1 cursor-col-resize transition-colors",
            handlePosition === "right" ? "right-0" : "left-0",
            isResizing ? "bg-border" : "bg-border/50"
          )}
          onMouseDown={handleMouseDown}
        >
          {/* Visual indicator */}
          <div className="absolute-center transform">
            <Ellipsis
              className={cn(
                "absolute-center text-input group-hover:text-foreground size-3 rotate-90",
                isResizing ? "text-foreground" : "text-input"
              )}
            />
          </div>
        </div>
      </div>
    </>
  )
}
