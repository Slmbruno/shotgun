"use client"

import React, { useEffect, useRef, useState } from "react"

import { cn } from "@shotgun/utils"

import { Tooltip, TooltipContent, TooltipTrigger } from "./Tooltip"

interface Props {
  content: string | number
  className?: string
}

const OverflowTooltip = ({ content, className = "" }: Props) => {
  const [isOverflowing, setIsOverflowing] = useState(false)

  const containerRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLParagraphElement>(null)

  useEffect(() => {
    const containerElement = containerRef.current
    const contentElement = contentRef.current

    if (containerElement && contentElement) {
      setIsOverflowing(contentElement.offsetWidth < contentElement.scrollWidth)
    }
  }, [content])

  return (
    <div ref={containerRef} className={cn("relative h-full truncate", className)}>
      <p ref={contentRef} className="truncate">
        {content}
      </p>

      {isOverflowing && (
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="absolute inset-0 size-full" />
          </TooltipTrigger>

          <TooltipContent>
            <p>{content}</p>
          </TooltipContent>
        </Tooltip>
      )}
    </div>
  )
}

export default OverflowTooltip
