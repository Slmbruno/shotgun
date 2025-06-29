import React, { useCallback, useRef, useState } from "react"
import useLocalStorageState from "use-local-storage-state"

import { cn } from "@shotgun/utils"

type Props = {
  children: React.ReactNode
  className?: string
  initialHeight?: number
  minHeight?: number
  maxHeight?: number
  // this is not very flexible in case we don't want to persist the height across sessions
  // but it's a good enough solution for now. extend this if we need more flexibility
  persistKey: string
}

export default function ResizableDiv({
  children,
  className,
  initialHeight = 300,
  minHeight = 50,
  maxHeight = 800,
  persistKey,
}: Props) {
  const [height, setHeight] = useLocalStorageState(`resizeable-div-${persistKey}`, {
    defaultValue: initialHeight,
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
      const mouseY = e.clientY - containerRect.top

      // Calculate absolute height in pixels, constrain between min and max heights
      const newHeight = Math.min(Math.max(mouseY, minHeight), maxHeight)
      setHeight(newHeight)
    },
    [isResizing, maxHeight, minHeight, setHeight]
  )

  const handleMouseUp = useCallback(() => {
    setIsResizing(false)
  }, [])

  // Add event listeners to document for smooth dragging
  React.useEffect(() => {
    if (isResizing) {
      document.addEventListener("mousemove", handleMouseMove)
      document.addEventListener("mouseup", handleMouseUp)
      return () => {
        document.removeEventListener("mousemove", handleMouseMove)
        document.removeEventListener("mouseup", handleMouseUp)
      }
    }
  }, [isResizing, handleMouseMove, handleMouseUp])

  return (
    <div
      ref={containerRef}
      className={cn("relative overflow-hidden", className)}
      style={{ height: `${height}px` }}
    >
      {/* This is a workaround to weird behavior from having the tradingview chart inside a resizable div */}
      {isResizing && <div className="absolute inset-0 z-10"></div>}

      {children}

      {/* Resizable Handle at Bottom */}
      <div
        className={`bg-background absolute right-0 bottom-0 left-0 h-2 cursor-row-resize transition-colors hover:bg-gray-500 ${
          isResizing ? "bg-gray-500" : ""
        }`}
        onMouseDown={handleMouseDown}
      >
        {/* Visual indicator */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 transform">
          <div className="h-1 w-8 rounded-full bg-gray-700 opacity-60"></div>
        </div>
      </div>
    </div>
  )
}
